// src/admin/pages/crm/CrmReports.jsx
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  TrendingUp,
  Users,
  Target,
  Award,
  Activity,
  FileText,
  Building2,
} from "lucide-react";
import { showToast } from "../../../components/common/Toast";
import {
  fetchReportFilterOptions,
  exportSalesReport,
  exportOpportunityReport,
  exportSalesPerformanceReport,
  exportActivityReport,
  exportQuotationReport,
  exportCustomerReport,
  exportLeadReport,
} from "../../store/slices/crmReportSlice";
import ReportPageShell from "../../components/crm/reports/ReportPageShell";
import SalesReport from "../../components/crm/reports/SalesReport";
import LeadReport from "../../components/crm/reports/LeadReport";
import OpportunityReport from "../../components/crm/reports/OpportunityReport";
import SalesPerformanceReport from "../../components/crm/reports/SalesPerformanceReport";
import ActivityReport from "../../components/crm/reports/ActivityReport";
import QuotationReport from "../../components/crm/reports/QuotationReport";
import CustomerReport from "../../components/crm/reports/CustomerReport";

const REPORT_TABS = [
  { key: "sales", label: "Sales", icon: TrendingUp },
  { key: "leads", label: "Lead", icon: Users },
  { key: "opportunities", label: "Opportunity", icon: Target },
  { key: "performance", label: "Sales Performance", icon: Award },
  { key: "activities", label: "Activity", icon: Activity },
  { key: "quotations", label: "Quotation", icon: FileText },
  { key: "customers", label: "Customer", icon: Building2 },
];

const EXPORT_BY_TAB = {
  sales: exportSalesReport,
  leads: exportLeadReport,
  opportunities: exportOpportunityReport,
  performance: exportSalesPerformanceReport,
  activities: exportActivityReport,
  quotations: exportQuotationReport,
  customers: exportCustomerReport,
};

const TAB_TITLES = {
  sales: {
    title: "Sales Reports",
    subtitle: "Deals won vs lost, total value, and monthly performance",
  },
  leads: {
    title: "Lead Report",
    subtitle: "Lead sources, statuses, and monthly acquisition trends",
  },
  opportunities: {
    title: "Opportunity Report",
    subtitle: "Pipeline value by stage, salesperson, and customer",
  },
  performance: {
    title: "Sales Performance",
    subtitle: "Salesperson leaderboard and win/loss trends",
  },
  activities: {
    title: "Activity Report",
    subtitle: "Calls, meetings, and follow-ups across the team",
  },
  quotations: {
    title: "Quotation Report",
    subtitle: "Quotation statuses, values, and monthly volume",
  },
  customers: {
    title: "Customer Report",
    subtitle: "Customer growth, industries, and engagement",
  },
};

const CrmReports = () => {
  const dispatch = useDispatch();
  const { exporting } = useSelector((s) => s.crmReports);

  const [activeTab, setActiveTab] = useState("sales");
  const [refreshing, setRefreshing] = useState(false);

  const [filters, setFilters] = useState({
    date_range: "month",
    from_date: "",
    to_date: "",
    salesperson_id: "",
    team_id: "",
    customer_id: "",
    lead_source: "",
    stage: "",
  });

  useEffect(() => {
    dispatch(fetchReportFilterOptions());
  }, [dispatch]);

  const handleFilterChange = (patch) => {
    setFilters((f) => ({ ...f, ...patch }));
  };

  const triggerRefresh = () => setRefreshing(true);
  const doneRefresh = () => setRefreshing(false);

  const handleExport = async (format) => {
    const thunk = EXPORT_BY_TAB[activeTab];
    if (!thunk) return;
    try {
      await dispatch(thunk({ filters, format })).unwrap();
      showToast(`Export downloaded (${format.toUpperCase()})`, "success");
    } catch (err) {
      showToast(err || "Failed to export report", "error");
      throw err;
    }
  };

  const meta = TAB_TITLES[activeTab];

  const commonProps = useMemo(
    () => ({
      filters,
      refreshing,
      onRefreshDone: doneRefresh,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filters, refreshing],
  );

  return (
    <div className="w-full overflow-x-hidden px-2 md:px-4">
      {/* ---- Header ---- */}
      <div className="mb-4 md:mb-6">
        <h2 className="inline-block text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
  CRM Reports
</h2>
        <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
          Understand sales performance, pipeline health, and customer activity
        </p>
      </div>

      {/* ---- Pill tab bar ---- */}
      {/* ---- Pill tab bar (full width) ---- */}
      <div className="mb-4 md:mb-6 overflow-x-auto">
        <div className="flex w-full items-center gap-1 p-1 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 min-w-max">
          {REPORT_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 justify-center inline-flex items-center gap-1.5 px-3 md:px-4 py-1.5 text-xs md:text-sm font-medium rounded-full whitespace-nowrap transition-all ${
                  active
                    ? "bg-green-500 text-white shadow-sm"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-white dark:hover:bg-gray-700/60"
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ---- Shell + active report ---- */}
      <ReportPageShell
        title={meta.title}
        subtitle={meta.subtitle}
        filters={filters}
        onFilterChange={handleFilterChange}
        onRefresh={triggerRefresh}
        onExport={handleExport}
        refreshing={refreshing}
        exporting={exporting}
      >
        {activeTab === "sales" && <SalesReport {...commonProps} />}
        {activeTab === "leads" && <LeadReport {...commonProps} />}
        {activeTab === "opportunities" && (
          <OpportunityReport {...commonProps} />
        )}
        {activeTab === "performance" && (
          <SalesPerformanceReport {...commonProps} />
        )}
        {activeTab === "activities" && <ActivityReport {...commonProps} />}
        {activeTab === "quotations" && <QuotationReport {...commonProps} />}
        {activeTab === "customers" && <CustomerReport {...commonProps} />}
      </ReportPageShell>
    </div>
  );
};

export default CrmReports;
