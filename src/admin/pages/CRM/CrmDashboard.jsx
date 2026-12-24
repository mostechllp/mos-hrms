// src/admin/pages/crm/CrmDashboard.jsx
import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Users,
  UserCheck,
  Briefcase,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  CalendarClock,
  AlertCircle,
  Target,
  FileText,
  DollarSign,
  RefreshCw,
  Plus,
  Eye,
  BarChart3,
  UserPlus,
  ClipboardList,
} from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  fetchCrmDashboard,
  setDashboardFilter,
} from "../../store/slices/crmDashboardSlice";

// ------------------------------------------------------------
// Config
// ------------------------------------------------------------
const CARD_COLOR_MAP = {
  blue: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
  green: "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
  red: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400",
  amber: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
  orange:
    "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400",
  indigo:
    "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400",
  purple:
    "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400",
  teal: "bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400",
  violet:
    "bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400",
  gray: "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400",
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

const formatDate = (d) => {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
};

const formatCurrency = (n) => {
  const v = Number(n || 0);
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(2)}Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(2)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}K`;
  return `₹${v}`;
};

const ICON_BY_NAME = {
  briefcase: Briefcase,
  "file-text": FileText,
  "user-check": UserCheck,
  "user-plus": UserPlus,
  users: Users,
};

const SECONDARY_CARD_DEFS = [
  { key: "newLeadsThisMonth", icon: Users, color: "blue" },
  { key: "wonDealsThisMonth", icon: TrendingUp, color: "green" },
  { key: "lostDealsThisMonth", icon: TrendingDown, color: "red" },
  { key: "followUpsDueToday", icon: CalendarClock, color: "amber" },
  { key: "overdueActivities", icon: AlertCircle, color: "orange" },
  { key: "conversionRate", icon: Target, color: "indigo" },
  { key: "quotationValue", icon: FileText, color: "purple" },
  { key: "averageDealValue", icon: DollarSign, color: "teal" },
];

// Shared heights for the two activity panels
const PANEL_MAX_H = "max-h-[440px]";
const ACTIVITY_LIST_MAX_H = "max-h-[380px]";

/* ---------- shared primitives (mirrors AccountsDashboard) ---------- */

const Card = ({ title, icon: Icon, children, className = "" }) => (
  <div
    className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 md:p-5 ${className}`}
  >
    {(title || Icon) && (
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-gray-800 dark:text-gray-100">
          {title}
        </h2>
        {Icon && <Icon size={16} className="text-gray-400" />}
      </div>
    )}
    {children}
  </div>
);

const PillSelect = ({ value, onChange, options, placeholder }) => (
  <select
    value={value}
    onChange={onChange}
    className="text-[11px] md:text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full px-3 py-1.5 border-0 focus:ring-2 focus:ring-green-500/30 outline-none cursor-pointer"
  >
    {placeholder && <option value="">{placeholder}</option>}
    {options.map((o) =>
      typeof o === "string" ? (
        <option key={o} value={o === placeholder ? "" : o}>
          {o}
        </option>
      ) : (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ),
    )}
  </select>
);

const KpiStat = ({ label, value, sub, icon: Icon, color, trend, fmt }) => {
  const bg =
    {
      green: "bg-green-100 dark:bg-green-900/30",
      blue: "bg-blue-100 dark:bg-blue-900/30",
      amber: "bg-amber-100 dark:bg-amber-900/30",
      red: "bg-red-100 dark:bg-red-900/30",
      violet: "bg-violet-100 dark:bg-violet-900/30",
      purple: "bg-purple-100 dark:bg-purple-900/30",
      orange: "bg-orange-100 dark:bg-orange-900/30",
      indigo: "bg-indigo-100 dark:bg-indigo-900/30",
      teal: "bg-teal-100 dark:bg-teal-900/30",
      gray: "bg-gray-100 dark:bg-gray-700",
    }[color] || "bg-gray-100 dark:bg-gray-700";

  const fg =
    {
      green: "text-green-600 dark:text-green-400",
      blue: "text-blue-600 dark:text-blue-400",
      amber: "text-amber-600 dark:text-amber-400",
      red: "text-red-600 dark:text-red-400",
      violet: "text-violet-600 dark:text-violet-400",
      purple: "text-purple-600 dark:text-purple-400",
      orange: "text-orange-600 dark:text-orange-400",
      indigo: "text-indigo-600 dark:text-indigo-400",
      teal: "text-teal-600 dark:text-teal-400",
      gray: "text-gray-600 dark:text-gray-400",
    }[color] || "text-gray-600 dark:text-gray-400";

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-200 dark:border-gray-700 transition-all hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex justify-between items-start mb-1 md:mb-2">
        <div
          className={`w-8 h-8 md:w-10 md:h-10 ${bg} rounded-xl flex items-center justify-center`}
        >
          {Icon && <Icon className={`w-4 h-4 md:w-5 md:h-5 ${fg}`} />}
        </div>
        {typeof trend === "number" && (
          <span
            className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${
              trend >= 0
                ? "text-green-600 dark:text-green-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {trend >= 0 ? (
              <TrendingUp size={12} />
            ) : (
              <TrendingDown size={12} />
            )}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className={`text-xl md:text-2xl font-bold ${fg} tabular-nums`}>
        {fmt ? fmt(value) : value}
      </div>
      <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 font-medium">
        {label}
      </div>
      {sub && (
        <div className="text-[10px] md:text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
          {sub}
        </div>
      )}
    </div>
  );
};

const Empty = () => (
  <div className="flex items-center justify-center h-full min-h-[160px] text-xs text-gray-400 dark:text-gray-500">
    No data available yet
  </div>
);

const LegendDot = ({ color, label }) => (
  <div className="flex items-center gap-1.5">
    <div className={`w-2 h-2 rounded-full ${color}`} />
    <span className="text-gray-600 dark:text-gray-400">{label}</span>
  </div>
);

const QuickAction = ({ icon: Icon, label, color, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center justify-center gap-2 px-3 py-2 text-white rounded-full text-xs md:text-sm font-semibold transition-colors shadow-sm hover:shadow-md ${color}`}
  >
    <Icon size={14} /> {label}
  </button>
);

const SecondaryAction = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center justify-center gap-2 px-3 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
  >
    <Icon size={13} /> {label}
  </button>
);

// ------------------------------------------------------------
// Component
// ------------------------------------------------------------
const CrmDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { data, loading, error, filters } = useSelector((s) => s.crmDashboard);

  useEffect(() => {
    dispatch(fetchCrmDashboard(filters));
  }, [dispatch, filters]);

  const {
    kpis,
    salesPipeline,
    leadSources,
    monthlySales,
    upcomingActivities,
    recentActivities,
    filters: filterOptions,
  } = data;

  const handleRefresh = () => dispatch(fetchCrmDashboard(filters));
  const setFilter = (k, v) => dispatch(setDashboardFilter({ [k]: v }));

  const pipelineChart = useMemo(
    () =>
      salesPipeline.map((s) => ({
        stage: s.stage,
        count: s.count,
        value: s.value,
        formatted_value: s.formattedValue,
        color: s.color,
      })),
    [salesPipeline],
  );

  const sourceChart = useMemo(
    () =>
      leadSources.map((s) => ({
        name: s.source,
        value: s.count,
        percentage: s.percentage,
        color: s.color,
      })),
    [leadSources],
  );

  const salesTrend = useMemo(
    () =>
      monthlySales.series.length
        ? monthlySales.series
        : monthlySales.labels.map((m, i) => ({
            month: m,
            deals: monthlySales.deals?.[i] ?? 0,
            value: monthlySales.values?.[i] ?? 0,
            formattedValue: monthlySales.formattedValues?.[i] ?? null,
          })),
    [monthlySales],
  );

  if (loading && !data.kpis?.totalLeads?.label) {
    return (
      <div className="w-full py-16 text-center text-xs text-gray-400 dark:text-gray-500">
        Loading CRM dashboard…
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="p-6 text-center">
          <p className="text-sm text-red-600 dark:text-red-400 font-medium">
            {error}
          </p>
          <button
            onClick={handleRefresh}
            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-green-500 rounded-full"
          >
            <RefreshCw size={13} /> Retry
          </button>
        </Card>
      </div>
    );
  }

  const dateRangesMap = filterOptions.dateRanges || {};
  const salespersons = filterOptions.salespersons || [];
  const salesTeams = filterOptions.salesTeams || [];

  return (
    <div className="w-full overflow-x-hidden space-y-5">
      {/* ---- KPI Stats ---- */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-5">
        <KpiStat
          label={kpis.totalLeads?.label || "Total Leads"}
          value={kpis.totalLeads?.display}
          sub="All leads"
          icon={Users}
          color="blue"
          fmt={(v) => v}
        />
        <KpiStat
          label={kpis.totalCustomers?.label || "Total Customers"}
          value={kpis.totalCustomers?.display}
          sub="Active customers"
          icon={UserCheck}
          color="green"
          fmt={(v) => v}
        />
        <KpiStat
          label={kpis.openOpportunities?.label || "Open Opportunities"}
          value={kpis.openOpportunities?.display}
          sub="In pipeline"
          icon={Briefcase}
          color="purple"
          fmt={(v) => v}
        />
        <KpiStat
          label={
            kpis.estimatedOpenDealValue?.label || "Estimated Open Deal Value"
          }
          value={kpis.estimatedOpenDealValue?.display}
          sub="Total pipeline value"
          icon={IndianRupee}
          color="amber"
          fmt={(v) => v}
        />
      </div>

      {/* ---- Secondary KPIs ---- */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-5">
        {SECONDARY_CARD_DEFS.map(({ key, icon, color }) => {
          const kpi = kpis[key] || { display: 0, label: "" };
          return (
            <KpiStat
              key={key}
              label={kpi.label}
              value={kpi.display}
              icon={icon}
              color={color}
              fmt={(v) => v}
            />
          );
        })}
      </div>

      {/* ---- Header ---- */}
      <div className="flex flex-wrap justify-between items-center mb-3 gap-3">
        <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
          CRM Overview
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <PillSelect
            value={filters.date_range}
            onChange={(e) => setFilter("date_range", e.target.value)}
            options={Object.entries(dateRangesMap).map(([value, label]) => ({
              value,
              label,
            }))}
          />
          <PillSelect
            value={filters.salesperson_id}
            onChange={(e) => setFilter("salesperson_id", e.target.value)}
            options={salespersons.map((s) => ({ value: s.id, label: s.name }))}
            placeholder="All Salespersons"
          />
          <PillSelect
            value={filters.team_id}
            onChange={(e) => setFilter("team_id", e.target.value)}
            options={salesTeams
              .filter((t) => t !== "All Teams")
              .map((t) => ({ value: t, label: t }))}
            placeholder="All Teams"
          />
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* ---- Meta strip ---- */}
      <div className="flex flex-wrap items-center gap-2 mb-5 text-[11px] text-gray-500 dark:text-gray-400">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 dark:bg-gray-700/50 rounded-full">
          <i className="fas fa-calendar text-gray-400"></i>
          {dateRangesMap[filters.date_range] ||
            String(filters.date_range || "").replace(/_/g, " ")}
        </span>
        {filters.salesperson_id && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 dark:bg-gray-700/50 rounded-full">
            <i className="fas fa-user text-gray-400"></i>
            {salespersons.find((s) => String(s.id) === String(filters.salesperson_id))
              ?.name || filters.salesperson_id}
          </span>
        )}
        {filters.team_id && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 dark:bg-gray-700/50 rounded-full">
            <i className="fas fa-users text-gray-400"></i>
            {filters.team_id}
          </span>
        )}
      </div>

      {/* ---- Charts ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5 mb-4 md:mb-5">
        <Card title="Sales Pipeline" icon={BarChart3}>
          {pipelineChart.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={pipelineChart}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e5e7eb"
                  opacity={0.3}
                />
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  formatter={(value, _name, entry) => {
                    const row = entry.payload;
                    return [
                      `${value} deal${value === 1 ? "" : "s"} · ${row.formatted_value || formatCurrency(row.value)}`,
                      row.stage,
                    ];
                  }}
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {pipelineChart.map((row, i) => (
                    <Cell key={i} fill={row.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Lead Sources">
          {sourceChart.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={sourceChart}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={45}
                  paddingAngle={2}
                  label={({ name, payload }) =>
                    `${name} ${payload?.percentage ?? 0}%`
                  }
                  labelLine={false}
                >
                  {sourceChart.map((row, i) => (
                    <Cell key={i} fill={row.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name, entry) => [
                    `${value} lead${value === 1 ? "" : "s"} (${entry.payload.percentage}%)`,
                    name,
                  ]}
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* ---- Monthly Sales ---- */}
      <Card
        title="Monthly Sales"
        className="mb-4 md:mb-5"
      >
        <div className="flex items-center justify-end gap-3 text-xs mb-4">
          <LegendDot color="bg-blue-500" label="Deals" />
          <LegendDot color="bg-emerald-500" label="Value" />
        </div>
        {salesTrend.length === 0 ? (
          <Empty />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesTrend}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e5e7eb"
                opacity={0.3}
              />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 11 }}
                allowDecimals={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 11 }}
                tickFormatter={formatCurrency}
              />
              <Tooltip
                formatter={(value, name, entry) =>
                  name === "value"
                    ? [
                        entry.payload.formattedValue || formatCurrency(value),
                        "Value",
                      ]
                    : [value, "Deals"]
                }
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="deals"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ r: 3 }}
                name="deals"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="value"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ r: 3 }}
                name="value"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* ---- Upcoming + Recent Activities ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5 mb-4 md:mb-5">
        <div
          className={`lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col ${PANEL_MAX_H}`}
        >
          <div className="flex items-center justify-between p-4 md:p-5 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
            <h2 className="text-base font-bold text-gray-800 dark:text-gray-100">
              Upcoming Activities
            </h2>
            <button
              onClick={() => navigate("/admin/crm/activities")}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              View all →
            </button>
          </div>

          {upcomingActivities.length === 0 ? (
            <Empty />
          ) : (
            <div
              className={`flex-1 overflow-auto scrollbar-thin ${ACTIVITY_LIST_MAX_H}`}
            >
              <table className="w-full border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                    {[
                      "Activity",
                      "Customer",
                      "Assignee",
                      "Due",
                      "Priority",
                      "Status",
                      "Action",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {upcomingActivities.map((a) => {
                    const badgeStyle = a.priorityBadge
                      ? {
                          backgroundColor: a.priorityBadge.bg,
                          color: a.priorityBadge.color,
                        }
                      : undefined;
                    const badgeClass = a.priorityBadge
                      ? ""
                      : priorityBadge(a.priority);

                    return (
                      <tr
                        key={a.id}
                        className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30"
                      >
                        <td className="px-4 py-2.5 text-xs font-semibold text-gray-800 dark:text-gray-200">
                          {a.title}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400">
                          {a.customer || "—"}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400">
                          {a.assignee || "—"}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400">
                          {a.dueLabel || formatDate(a.dueDate)}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${badgeClass}`}
                            style={badgeStyle}
                          >
                            {a.priority}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400">
                          {a.status}
                        </td>
                        <td className="px-4 py-2.5">
                          <button
                            onClick={() =>
                              navigate(
                                a.id
                                  ? `/admin/crm/activities/${a.id}`
                                  : "/admin/crm/activities",
                              )
                            }
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-blue-500"
                            title="View"
                          >
                            <Eye size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div
          className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col ${PANEL_MAX_H}`}
        >
          <div className="p-4 md:p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between flex-shrink-0">
            <h2 className="text-base font-bold text-gray-800 dark:text-gray-100">
              Recent Activity
            </h2>
            {recentActivities.length > 0 && (
              <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500">
                {recentActivities.length} event
                {recentActivities.length === 1 ? "" : "s"}
              </span>
            )}
          </div>

          <div
            className={`flex-1 overflow-y-auto scrollbar-thin ${ACTIVITY_LIST_MAX_H}`}
          >
            <div className="p-4 space-y-3">
              {recentActivities.length === 0 ? (
                <Empty />
              ) : (
                recentActivities.map((act) => {
                  const Icon = ICON_BY_NAME[act.icon] || AlertCircle;
                  return (
                    <div
                      key={act.id}
                      className="flex items-start gap-3 pb-3 border-b border-gray-100 dark:border-gray-700/50 last:border-b-0 last:pb-0"
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ backgroundColor: `${act.color}20` }}
                      >
                        <Icon size={16} style={{ color: act.color }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                          {act.title}
                        </p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                          {act.subtitle}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ---- Quick Actions ---- */}
      <Card title="Quick Actions">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
          <QuickAction
            icon={Plus}
            label="Add Lead"
            color="bg-green-500 hover:bg-green-600"
            onClick={() => navigate("/admin/crm/leads/new")}
          />
          <QuickAction
            icon={UserPlus}
            label="Add Customer"
            color="bg-blue-500 hover:bg-blue-600"
            onClick={() => navigate("/admin/crm/customers/new")}
          />
          <QuickAction
            icon={ClipboardList}
            label="Add Opportunity"
            color="bg-amber-500 hover:bg-amber-600"
            onClick={() => navigate("/admin/crm/opportunities/new")}
          />
          <QuickAction
            icon={CalendarClock}
            label="Schedule Activity"
            color="bg-violet-500 hover:bg-violet-600"
            onClick={() => navigate("/admin/crm/activities")}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-3 mt-3">
          <SecondaryAction
            icon={Eye}
            label="View All Leads"
            onClick={() => navigate("/admin/crm/leads")}
          />
          <SecondaryAction
            icon={BarChart3}
            label="View Pipeline"
            onClick={() => navigate("/admin/crm/opportunities")}
          />
          <SecondaryAction
            icon={FileText}
            label="View Reports"
            onClick={() => navigate("/admin/crm/reports")}
          />
        </div>
      </Card>
    </div>
  );
};

export default CrmDashboard;