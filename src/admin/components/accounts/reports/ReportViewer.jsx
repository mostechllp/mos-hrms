// src/admin/components/accounts/reports/ReportViewer.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ChevronDown,
  Printer,
  RotateCcw,
  X,
  Filter,
  FileText,
  Settings,
  Share,
  Landmark,
  Loader2,
  BarChart2,
  LineChart,
} from "lucide-react";
import { pnlData as fallbackPnlData } from "../../../utils/reportsData";
import SearchableSelect from "../../../../components/common/SearchableSelect";
import ExportModal from "../../../../components/common/ExportModal";
import {
  // existing
  fetchProfitAndLoss,
  fetchPnlFormOptions,
  fetchAccountantFormOptions,
  fetchAccountTypeSummary,
  fetchGeneralLedger,
  fetchDetailedGeneralLedger,
  fetchTrialBalance,
  exportAccountantReport,
  exportPnlPdf,
  exportPnlExcel,
  // new — options
  fetchPnlSchedule3FormOptions,
  fetchCashFlowFormOptions,
  fetchBalanceSheetFormOptions,
  fetchHorizontalBalanceSheetFormOptions,
  fetchBalanceSheetSchedule3FormOptions,
  fetchCashFlowForecastFormOptions,
  // new — data
  fetchPnlSchedule3,
  fetchCashFlowStatement,
  fetchBalanceSheet,
  fetchHorizontalBalanceSheet,
  fetchBalanceSheetSchedule3,
  fetchCashFlowForecasting,
  // new — exports
  exportPnlSchedule3,
  exportCashFlowStatement,
  exportBalanceSheet,
  exportHorizontalBalanceSheet,
  exportBalanceSheetSchedule3,
  exportCashFlowForecasting,
  clearAllReportData,
  fetchHorizontalPnl,
  fetchHorizontalPnlFormOptions,
  exportHorizontalPnl,
  fetchBusinessPerformance,
  fetchBizPerfFormOptions,
  exportBusinessPerformance,
  fetchMovementEquity,
  fetchMovementEquityFormOptions,
  exportMovementEquity,
  // sales
  fetchSalesFormOptions,
  fetchSalesByCustomer,
  fetchSalesByItem,
  fetchSalesBySalesperson,
  fetchSalesSummary,
  fetchSalesChannelSyncSummary,
  exportSalesReport,
  // receivables (existing + additions)
  fetchReceivablesFormOptions,
  fetchArAgingSummary,
  fetchArAgingDetails,
  fetchInvoiceDetails,
  fetchSalesOrderDetails,
  fetchDeliveryChallanDetails,
  exportReceivablesReport,
  fetchQuoteDetails,
  fetchQuoteItemDetails,
  fetchCustomerBalanceSummary,
  fetchReceivableSummary,
  fetchReceivableDetails,
  exportQuoteDetails,
  exportQuoteItemDetails,
  exportCustomerBalanceSummary,
  exportReceivableSummary,
  exportReceivableDetails,
  // retention
  fetchRetentionFormOptions,
  fetchRenewalFailures,
  exportRenewalFailures,
  // payments received
  fetchPaymentsReceivedFormOptions,
  fetchPaymentsReceived,
  fetchTimeToGetPaid,
  fetchCreditNoteDetails,
  fetchRefundHistory,
  exportPaymentsReceivedReport,
  // recurring invoice
  fetchRecurringInvoiceFormOptions,
  fetchRecurringInvoiceDetails,
  exportRecurringInvoiceDetails,
  // payables
  fetchPayablesFormOptions,
  fetchVendorBalanceSummary,
  fetchApAgingSummary,
  fetchApAgingDetails,
  fetchBillDetails,
  fetchVendorCreditDetails,
  fetchPaymentsMade,
  exportVendorBalanceSummary,
  exportApAgingSummary,
  exportApAgingDetails,
  exportBillDetails,
  exportVendorCreditDetails,
  exportPaymentsMade,
  fetchPayablesRefundHistory,
  fetchPurchaseOrderDetails,
  fetchPurchaseOrdersByVendor,
  fetchPurchaseOrderByItem,
  fetchPayableSummary,
  fetchPayableDetails,
  exportPayablesRefundHistory,
  exportPurchaseOrderDetails,
  exportPurchaseOrdersByVendor,
  exportPurchaseOrderByItem,
  exportPayableSummary,
  exportPayableDetails,
  // taxes
  fetchTaxesFormOptions,
  fetchTdsSummary,
  fetchTdsReceivableSummary,
  fetchTcsPayableSummary,
  exportTdsSummary,
  exportTdsReceivableSummary,
  exportTcsPayableSummary,
  // purchases & expenses
  fetchPurchasesFormOptions,
  fetchPurchasesByVendor,
  fetchPurchasesByItem,
  fetchExpenseDetails,
  fetchExpensesByCategory,
  exportPurchasesByVendor,
  exportPurchasesByItem,
  exportExpenseDetails,
  exportExpensesByCategory,
  fetchExpensesByCustomer,
  fetchExpensesByProject,
  fetchExpensesByEmployee,
  fetchBillableExpenseDetails,
  exportExpensesByCustomer,
  exportExpensesByProject,
  exportExpensesByEmployee,
  exportBillableExpenseDetails,
  // banking
  fetchBankingFormOptions,
  fetchReconciliationStatus,
  exportReconciliationStatus,
  // projects & timesheet
  fetchProjectsFormOptions,
  fetchProjectDetails,
  fetchProjectsCostSummary,
  fetchProjectsRevenueSummary,
  fetchProjectsPerformanceSummary,
  exportProjectDetails,
  exportProjectsCostSummary,
  exportProjectsRevenueSummary,
  exportProjectsPerformanceSummary,
  fetchTimesheetDetails,
  fetchTimesheetProfitabilitySummary,
  fetchProjectSummary,
  exportTimesheetDetails,
  exportTimesheetProfitabilitySummary,
  exportProjectSummary,
  // budgets
  fetchBudgetsFormOptions,
  fetchBudgetVsActuals,
  exportBudgetVsActuals,
  // currency
  fetchCurrencyFormOptions,
  fetchRealizedGainOrLoss,
  fetchUnrealizedGainOrLoss,
  exportRealizedGainOrLoss,
  exportUnrealizedGainOrLoss,
  // activity
  fetchActivityFormOptions,
  fetchSystemMails,
  fetchActivityLogs,
  fetchExceptionReport,
  fetchPortalActivities,
  fetchCustomerReviews,
  fetchApiUsage,
  exportSystemMails,
  exportActivityLogs,
  exportExceptionReport,
  exportPortalActivities,
  exportCustomerReviews,
  exportApiUsage,
  // automation
  fetchAutomationFormOptions,
  fetchScheduledDateWorkflowRules,
  fetchScheduledTimeWorkflowActions,
  fetchWorkflowExecutionLogs,
  exportScheduledDateWorkflowRules,
  exportScheduledTimeWorkflowActions,
  exportWorkflowExecutionLogs,
  // accountant additions
  fetchAccountTransactions,
  fetchAccountTypeTransactions,
  fetchDayBook,
  fetchJournalReport,
  exportAccountTransactions,
  exportAccountTypeTransactions,
  exportDayBook,
  exportJournalReport,
} from "../../../store/slices/accounts/reportsSlice";
import ProfitAndLossReport from "./ProfitAndLossReport";
import AccountTypeSummaryReport from "./AccountTypeSummaryReport";
import GeneralLedgerReport from "./GeneralLedgerReport";
import DetailedGeneralLedgerReport from "./DetailedGeneralLedgerReport";
import TrialBalanceReport from "./TrialBalanceReport";
import PnlSchedule3Report from "./PnlSchedule3Report";
import CashFlowStatementReport from "./CashFlowStatementReport";
import BalanceSheetReport from "./BalanceSheetReport";
import HorizontalBalanceSheetReport from "./HorizontalBalanceSheetReport";
import BalanceSheetSchedule3Report from "./BalanceSheetSchedule3Report";
import CashFlowForecastingReport from "./CashFlowForecastingReport";
import HorizontalPnlReport from "./HorizontalPnlReport";
import BusinessPerformanceReport from "./BusinessPerformanceReport";
import MovementOfEquityReport from "./MovementOfEquityReport";
import SalesByCustomerReport from "./SalesByCustomerReport";
import SalesByItemReport from "./SalesByItemReport";
import SalesBySalespersonReport from "./SalesBySalespersonReport";
import SalesSummaryReport from "./SalesSummaryReport";
import SalesChannelSyncSummaryReport from "./SalesChannelSyncSummaryReport";
import ArAgingSummaryReport from "./ArAgingSummaryReport";
import ArAgingDetailsReport from "./ArAgingDetailsReport";
import InvoiceDetailsReport from "./InvoiceDetailsReport";
import SalesOrderDetailsReport from "./SalesOrderDetailsReport";
import DeliveryChallanDetailsReport from "./DeliveryChallanDetailsReport";
import RenewalFailuresReport from "./RenewalFailuresReport";
import PaymentsReceivedReport from "./PaymentsReceivedReport";
import TimeToGetPaidReport from "./TimeToGetPaidReport";
import CreditNoteDetailsReport from "./CreditNoteDetailsReport";
import RefundHistoryReport from "./RefundHistoryReport";
import RecurringInvoiceDetailsReport from "./RecurringInvoiceDetailsReport";
import VendorBalanceSummaryReport from "./VendorBalanceSummaryReport";
import ApAgingSummaryReport from "./ApAgingSummaryReport";
import ApAgingDetailsReport from "./ApAgingDetailsReport";
import BillDetailsReport from "./BillDetailsReport";
import VendorCreditDetailsReport from "./VendorCreditDetailsReport";
import PaymentsMadeReport from "./PaymentsMadeReport";
import TdsSummaryReport from "./TdsSummaryReport";
import TdsReceivableSummaryReport from "./TdsReceivableSummaryReport";
import TcsPayableSummaryReport from "./TcsPayableSummaryReport";
import PurchasesByVendorReport from "./PurchasesByVendorReport";
import PurchasesByItemReport from "./PurchasesByItemReport";
import ExpenseDetailsReport from "./ExpenseDetailsReport";
import ExpensesByCategoryReport from "./ExpensesByCategoryReport";
import ReconciliationStatusReport from "./ReconciliationStatusReport";
import QuoteDetailsReport from "./QuoteDetailsReport";
import QuoteItemDetailsReport from "./QuoteItemDetailsReport";
import CustomerBalanceSummaryReport from "./CustomerBalanceSummaryReport";
import ReceivableSummaryReport from "./ReceivableSummaryReport";
import ReceivableDetailsReport from "./ReceivableDetailsReport";
import PayablesRefundHistoryReport from "./PayablesRefundHistoryReport";
import PurchaseOrderDetailsReport from "./PurchaseOrderDetailsReport";
import PurchaseOrdersByVendorReport from "./PurchaseOrdersByVendorReport";
import PurchaseOrderByItemReport from "./PurchaseOrderByItemReport";
import PayableSummaryReport from "./PayableSummaryReport";
import PayableDetailsReport from "./PayableDetailsReport";
import ExpensesByCustomerReport from "./ExpensesByCustomerReport";
import ExpensesByProjectReport from "./ExpensesByProjectReport";
import ExpensesByEmployeeReport from "./ExpensesByEmployeeReport";
import BillableExpenseDetailsReport from "./BillableExpenseDetailsReport";
import ProjectDetailsReport from "./ProjectDetailsReport";
import ProjectsCostSummaryReport from "./ProjectsCostSummaryReport";
import ProjectsRevenueSummaryReport from "./ProjectsRevenueSummaryReport";
import ProjectsPerformanceSummaryReport from "./ProjectsPerformanceSummaryReport";
import BudgetVsActualsReport from "./BudgetVsActualsReport";
import RealizedGainOrLossReport from "./RealizedGainOrLossReport";
import UnrealizedGainOrLossReport from "./UnrealizedGainOrLossReport";
import TimesheetDetailsReport from "./TimesheetDetailsReport";
import TimesheetProfitabilitySummaryReport from "./TimesheetProfitabilitySummaryReport";
import ProjectSummaryReport from "./ProjectSummaryReport";
import SystemMailsReport from "./SystemMailsReport";
import ActivityLogsReport from "./ActivityLogsReport";
import ExceptionReport from "./ExceptionReport";
import PortalActivitiesReport from "./PortalActivitiesReport";
import CustomerReviewsReport from "./CustomerReviewsReport";
import ApiUsageReport from "./ApiUsageReport";
import ScheduledDateWorkflowRulesReport from "./ScheduledDateWorkflowRulesReport";
import ScheduledTimeWorkflowActionsReport from "./ScheduledTimeWorkflowActionsReport";
import WorkflowExecutionLogsReport from "./WorkflowExecutionLogsReport";
import AccountTransactionsReport from "./AccountTransactionsReport";
import AccountTypeTransactionsReport from "./AccountTypeTransactionsReport";
import DayBookReport from "./DayBookReport";
import JournalReport from "./JournalReport";

const GhostBtn = ({ children, className = "", ...props }) => (
  <button
    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs md:text-sm font-medium text-gray-600 dark:text-gray-300 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors ${className}`}
    {...props}
  >
    {children}
  </button>
);

const Card = ({ children, className = "" }) => (
  <div
    className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-soft ${className}`}
  >
    {children}
  </div>
);

const fmtNum = (val) => {
  if (val === null || val === undefined) return "";
  const num = Number(val);
  return num < 0
    ? `(${Math.abs(num).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })})`
    : num.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
};

// Use for charts to show a minus sign instead of accounting brackets
const fmtChartNum = (val) => {
  if (val === null || val === undefined) return "";
  const num = Number(val);
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

/* ---------- Filter value normalizers (module scope) ---------- */
const normalizeDateRange = (v) => {
  if (!v) return "this_month";
  const s = String(v).trim().toLowerCase().replace(/\s+/g, "_");
  const map = {
    this_month: "this_month",
    last_month: "last_month",
    this_quarter: "this_quarter",
    last_quarter: "last_quarter",
    this_year: "this_year",
    last_year: "last_year",
    today: "today",
    yesterday: "yesterday",
    custom: "custom",
  };
  return map[s] || s;
};

const normalizeCompareWith = (v) => {
  if (!v) return "none";
  const s = String(v).trim().toLowerCase().replace(/\s+/g, "_");
  const map = {
    none: "none",
    previous_period: "previous_period",
    previous_year: "previous_year",
  };
  return map[s] || s;
};

const normalizeBasis = (v) => {
  if (!v) return "accrual";
  const s = String(v).trim().toLowerCase();
  return s === "cash" ? "cash" : "accrual";
};

// Existing accountant reports (endpoint slug for exportAccountantReport)
const ACCOUNTANT_EXPORT_ENDPOINT_MAP = {
  "Account Type Summary": "account-type-summary",
  "General Ledger": "general-ledger",
  "Detailed General Ledger": "detailed-general-ledger",
  "Trial Balance": "trial-balance",
  "Account Transactions": "account-transactions",
  "Account Type Transactions": "account-type-transactions",
  "Day Book": "day-book",
  "Journal Report": "journal-report",
};

// Sales reports (endpoint slug for exportSalesReport)
const SALES_EXPORT_SLUG_MAP = {
  "Sales by Customer": "sales-by-customer",
  "Sales by Item": "sales-by-item",
  "Sales by Salesperson": "sales-by-salesperson",
  "Sales Summary": "sales-summary",
  "Sales Channel Integrations Sync Summary":
    "sales-channel-integrations-sync-summary",
};

// Receivables reports (endpoint slug for exportReceivablesReport)
const RECEIVABLES_EXPORT_SLUG_MAP = {
  "AR Aging Summary": "ar-aging-summary",
  "AR Aging Details": "ar-aging-details",
  "Invoice Details": "invoice-details",
  "Sales Order Details": "sales-order-details",
  "Delivery Challan Details": "delivery-challan-details",
  "Quote Details": "quote-details",
  "Quote Item Details": "quote-item-details",
  "Customer Balance Summary": "customer-balance-summary",
  "Receivable Summary": "receivable-summary",
  "Receivable Details": "receivable-details",
};

// Payables reports: name -> slug (used for exports)
const PAYABLES_EXPORT_SLUG_MAP = {
  "Vendor Balance Summary": "vendor-balance-summary",
  "AP Aging Summary": "ap-aging-summary",
  "AP Aging Details": "ap-aging-details",
  "Bill Details": "bill-details",
  "Vendor Credit Details": "vendor-credit-details",
  "Payments Made": "payments-made",
  "Refund History (Payables)": "refund-history",
  "Purchase Order Details": "purchase-order-details",
  "Purchase Orders by Vendor": "purchase-orders-by-vendor",
  "Purchase Order by Item": "purchase-order-by-item",
  "Payable Summary": "payable-summary",
  "Payable Details": "payable-details",
};

const isPayablesReportMatch = (report) =>
  Boolean(report && PAYABLES_EXPORT_SLUG_MAP[report.name]);

// Taxes reports: name -> slug
const TAXES_EXPORT_SLUG_MAP = {
  "TDS Summary": "tds-summary",
  "TDS Receivable Summary": "tds-receivable-summary",
  "TCS Payable Summary": "tcs-payable-summary",
};

const isTaxesReportMatch = (report) =>
  Boolean(report && TAXES_EXPORT_SLUG_MAP[report.name]);

// Purchases & Expenses reports: name -> slug
const PURCHASES_EXPORT_SLUG_MAP = {
  "Purchases by Vendor": "purchases-by-vendor",
  "Purchases by Item": "purchases-by-item",
  "Expense Details": "expense-details",
  "Expenses by Category": "expenses-by-category",
  "Expenses by Customer": "expenses-by-customer",
  "Expenses by Project": "expenses-by-project",
  "Expenses by Employee": "expenses-by-employee",
  "Billable Expense Details": "billable-expense-details",
};

const isPurchasesReportMatch = (report) =>
  Boolean(report && PURCHASES_EXPORT_SLUG_MAP[report.name]);

// Banking reports: name -> slug
const BANKING_EXPORT_SLUG_MAP = {
  "Reconciliation Status": "reconciliation-status",
};

const isBankingReportMatch = (report) =>
  Boolean(report && BANKING_EXPORT_SLUG_MAP[report.name]);

// Projects & Timesheet
const PROJECTS_EXPORT_SLUG_MAP = {
  "Project Details": "project-details",
  "Projects Cost Summary": "projects-cost-summary",
  "Projects Revenue Summary": "projects-revenue-summary",
  "Projects Performance Summary": "projects-performance-summary",
  "Timesheet Details": "timesheet-details",
  "Timesheet Profitability Summary": "timesheet-profitability-summary",
  "Project Summary": "project-summary",
};
const isProjectsReportMatch = (report) =>
  Boolean(report && PROJECTS_EXPORT_SLUG_MAP[report.name]);

const BUDGETS_EXPORT_SLUG_MAP = {
  "Budget vs Actuals": "budget-vs-actuals",
};
const isBudgetsReportMatch = (report) =>
  Boolean(report && BUDGETS_EXPORT_SLUG_MAP[report.name]);

// Currency
const CURRENCY_EXPORT_SLUG_MAP = {
  "Realized Gain/Loss": "realized-gain-or-loss",
  "Unrealized Gain/Loss": "unrealized-gain-or-loss",
};
const isCurrencyReportMatch = (report) =>
  Boolean(report && CURRENCY_EXPORT_SLUG_MAP[report.name]);

// Activity
const ACTIVITY_EXPORT_SLUG_MAP = {
  "System Mails": "system-mails",
  "Activity Logs & Audit Trail": "activity-logs",
  "Exception Report": "exception-report",
  "Portal Activities": "portal-activities",
  "Customer Reviews": "customer-reviews",
  "API Usage": "api-usage",
};
const isActivityReportMatch = (report) =>
  Boolean(report && ACTIVITY_EXPORT_SLUG_MAP[report.name]);

// Automation
const AUTOMATION_EXPORT_SLUG_MAP = {
  "Scheduled Date Based Workflow Rules": "scheduled-date-workflow-rules",
  "Scheduled Time Based Workflow Actions": "scheduled-time-workflow-actions",
  "Workflow Execution Logs": "workflow-execution-logs",
};
const isAutomationReportMatch = (report) =>
  Boolean(report && AUTOMATION_EXPORT_SLUG_MAP[report.name]);

/* ---------- Param builders ---------- */
const buildPayablesParams = (filters, reportName) => {
  const base = {
    date_range: normalizeDateRange(filters.dateRange),
    date_from: filters.dateFrom,
    date_to: filters.dateTo,
    date_by: filters.dateBy,
    status: filters.status,
    vendor_id: filters.vendorId,
    currency: filters.currency,
    group_by: filters.groupBy || "none",
    search: filters.search,
  };
  if (reportName === "Vendor Balance Summary") {
    return { ...base, as_of: filters.asOf };
  }
  if (reportName === "AP Aging Summary" || reportName === "AP Aging Details") {
    return {
      as_of: filters.asOf,
      aging_by: filters.agingBy || "due_date",
      include_vendor_credits: filters.includeVendorCredits,
      vendor_id: filters.vendorId,
      currency: filters.currency,
      group_by: filters.groupBy || "none",
      search: filters.search,
    };
  }
  if (reportName === "Payments Made") {
    return {
      ...base,
      payment_mode: filters.paymentMode,
      paid_through: filters.paidThrough,
      payment_type: filters.paymentType,
    };
  }
  if (reportName === "Refund History (Payables)") {
    return {
      date_range: normalizeDateRange(filters.dateRange),
      date_from: filters.dateFrom,
      date_to: filters.dateTo,
      payment_mode: filters.paymentMode,
      vendor_id: filters.vendorId,
      currency: filters.currency,
      group_by: filters.groupBy || "none",
      search: filters.search,
    };
  }
  if (
    reportName === "Purchase Orders by Vendor" ||
    reportName === "Purchase Order by Item"
  ) {
    return {
      date_range: normalizeDateRange(filters.dateRange),
      date_from: filters.dateFrom,
      date_to: filters.dateTo,
      status: filters.status,
      vendor_id: filters.vendorId,
      currency: filters.currency,
      group_by: filters.groupBy || "none",
      search: filters.search,
    };
  }
  // Purchase Order Details / Payable Summary / Payable Details
  return { ...base, status: filters.status, vendor_id: filters.vendorId };
};

const buildTaxesParams = (filters, reportName) => {
  const base = {
    date_range: normalizeDateRange(filters.dateRange),
    date_from: filters.dateFrom,
    date_to: filters.dateTo,
    date_by: filters.dateBy,
    status: filters.status,
    currency: filters.currency,
    group_by: filters.groupBy || "section",
    search: filters.search,
  };
  if (reportName === "TDS Summary") {
    return {
      ...base,
      section: filters.section,
      payee_id: filters.payeeId,
      pan: filters.pan,
    };
  }
  if (reportName === "TDS Receivable Summary") {
    return {
      ...base,
      customer_id: filters.customerId,
      section: filters.section,
    };
  }
  if (reportName === "TCS Payable Summary") {
    return { ...base, vendor_id: filters.vendorId, section: filters.section };
  }
  return base;
};

const buildPurchasesParams = (filters, reportName) => {
  const base = {
    date_range: normalizeDateRange(filters.dateRange),
    date_from: filters.dateFrom,
    date_to: filters.dateTo,
    status: filters.status,
    currency: filters.currency,
    group_by: filters.groupBy || "none",
    search: filters.search,
  };
  if (reportName === "Purchases by Vendor") {
    return { ...base, vendor_id: filters.vendorId };
  }
  if (reportName === "Purchases by Item") {
    return { ...base, item_id: filters.itemId };
  }
  if (reportName === "Expense Details") {
    return {
      ...base,
      expense_account_id: filters.expenseAccountId,
      vendor_id: filters.vendorId,
    };
  }
  if (reportName === "Expenses by Customer") {
    return {
      ...base,
      customer_id: filters.customerId,
      expense_account_id: filters.expenseAccountId,
    };
  }
  if (reportName === "Expenses by Project") {
    return {
      ...base,
      project_id: filters.projectId,
      expense_account_id: filters.expenseAccountId,
    };
  }
  if (reportName === "Expenses by Employee") {
    return {
      ...base,
      employee_id: filters.employeeId,
      expense_account_id: filters.expenseAccountId,
    };
  }
  if (reportName === "Billable Expense Details") {
    return {
      ...base,
      customer_id: filters.customerId,
      project_id: filters.projectId,
      employee_id: filters.employeeId,
      is_billable: 1,
    };
  }
  // Expenses by Category
  return { ...base, expense_account_id: filters.expenseAccountId };
};

const buildBankingParams = (filters, reportName) => {
  const base = {
    date_range: normalizeDateRange(filters.dateRange),
    date_from: filters.dateFrom,
    date_to: filters.dateTo,
    status: filters.status,
    currency: filters.currency,
    group_by: filters.groupBy || "none",
    search: filters.search,
  };
  if (reportName === "Reconciliation Status") {
    return { ...base, bank_account_id: filters.bankAccountId };
  }
  return base;
};

const buildReceivablesParams = (filters, reportName) => {
  const isAging =
    reportName === "AR Aging Summary" || reportName === "AR Aging Details";
  if (isAging) {
    return {
      as_of: filters.asOf,
      aging_by: filters.agingBy || "due_date",
      entities: filters.entities,
      show_by: filters.showBy,
      group_by: filters.groupBy || "none",
      aging_bucket:
        reportName === "AR Aging Details" ? filters.agingBucket : undefined,
      customer_id: filters.customerId,
      salesperson_id: filters.salespersonId,
      currency: filters.currency,
      include_zero_balance: filters.includeZeroBalance,
      search: filters.search,
    };
  }
  if (
    reportName === "Quote Details" ||
    reportName === "Quote Item Details" ||
    reportName === "Customer Balance Summary" ||
    reportName === "Receivable Summary" ||
    reportName === "Receivable Details"
  ) {
    return {
      date_range: normalizeDateRange(filters.dateRange),
      date_from: filters.dateFrom,
      date_to: filters.dateTo,
      status: filters.status,
      customer_id: filters.customerId,
      currency: filters.currency,
      group_by: filters.groupBy || "none",
      search: filters.search,
    };
  }
  return {
    date_range: normalizeDateRange(filters.dateRange),
    date_from: filters.dateFrom,
    date_to: filters.dateTo,
    date_by: filters.dateBy,
    status: filters.status,
    customer_id: filters.customerId,
    salesperson_id:
      reportName === "Delivery Challan Details"
        ? undefined
        : filters.salespersonId,
    delivery_method:
      reportName === "Sales Order Details" ? filters.deliveryMethod : undefined,
    challan_type:
      reportName === "Delivery Challan Details"
        ? filters.challanType
        : undefined,
    currency: filters.currency,
    group_by: filters.groupBy || "none",
    include_items: filters.includeItems,
    search: filters.search,
  };
};

const buildRenewalFailuresParams = (filters) => ({
  as_of: filters.asOf,
  date_range: normalizeDateRange(filters.dateRange),
  date_from: filters.dateFrom,
  date_to: filters.dateTo,
  customer_id: filters.customerId,
  recurring_invoice_id: filters.recurringInvoiceId,
  status: filters.status,
  currency: filters.currency,
  group_by: filters.groupBy || "none",
  search: filters.search,
});

const PAYMENTS_RECEIVED_SLUG_MAP = {
  "Payments Received": "payments-received",
  "Time to Get Paid": "time-to-get-paid",
  "Credit Note Details": "credit-note-details",
  "Refund History": "refund-history",
};

const isPaymentsReceivedReportMatch = (report) =>
  Boolean(
    report &&
    PAYMENTS_RECEIVED_SLUG_MAP[report.name] &&
    report.category !== "Payables",
  );

const buildPaymentsReceivedParams = (filters, reportName) => ({
  date_range: normalizeDateRange(filters.dateRange),
  date_from: filters.dateFrom,
  date_to: filters.dateTo,
  customer_id: filters.customerId,
  payment_mode: filters.paymentMode,
  status: filters.status,
  transaction_type:
    reportName === "Payments Received" ? filters.transactionType : undefined,
  deposit_to:
    reportName === "Payments Received" || reportName === "Refund History"
      ? filters.depositTo
      : undefined,
  salesperson_id:
    reportName === "Credit Note Details" ? filters.salespersonId : undefined,
  only_open_balance:
    reportName === "Credit Note Details" ? filters.onlyOpenBalance : undefined,
  include_invoices:
    reportName === "Time to Get Paid" ? filters.includeInvoices : undefined,
  currency: filters.currency,
  group_by: filters.groupBy || "none",
  search: filters.search,
});

const buildSalesParams = (filters, reportName) => {
  const base = {
    date_range: normalizeDateRange(filters.dateRange),
    date_from: filters.dateFrom,
    date_to: filters.dateTo,
    status: filters.status,
    search: filters.search,
  };
  if (reportName === "Sales Channel Integrations Sync Summary") {
    return { ...base, channel_type: filters.channelType };
  }
  return {
    ...base,
    customer_id: filters.customerId,
    item_id: reportName === "Sales by Item" ? filters.itemId : undefined,
    salesperson_id: filters.salespersonId,
    currency: filters.currency,
    compare_with: normalizeCompareWith(filters.compareWith),
    include_credit_notes:
      reportName === "Sales by Customer" || reportName === "Sales by Item"
        ? filters.includeCreditNotes
        : undefined,
    group_by:
      reportName === "Sales Summary" ? filters.groupBy || "day" : undefined,
  };
};

const buildProjectsParams = (filters, reportName) => {
  const base = {
    date_range: normalizeDateRange(filters.dateRange),
    date_from: filters.dateFrom,
    date_to: filters.dateTo,
    status: filters.status, // "all" | "active" | ...
    customer_id: filters.customerId,
    project_id: filters.projectId,
    currency: filters.currency,
    group_by: filters.groupBy || "none",
    search: filters.search,
  };
  return base;
};

const buildBudgetsParams = (filters) => ({
  date_range: normalizeDateRange(filters.dateRange),
  date_from: filters.dateFrom,
  date_to: filters.dateTo,
  budget_id: filters.budgetId,
  account_id: filters.accountId,
  currency: filters.currency,
  group_by: filters.groupBy || "none",
  search: filters.search,
});

const buildCurrencyParams = (filters) => ({
  date_range: normalizeDateRange(filters.dateRange),
  date_from: filters.dateFrom,
  date_to: filters.dateTo,
  currency_code: filters.currencyCode,
  account_id: filters.accountId,
  group_by: filters.groupBy || "none",
  search: filters.search,
});

const buildActivityParams = (filters) => ({
  date_range: normalizeDateRange(filters.dateRange),
  date_from: filters.dateFrom,
  date_to: filters.dateTo,
  search: filters.search,
});

const buildAutomationParams = (filters) => ({
  date_range: normalizeDateRange(filters.dateRange),
  date_from: filters.dateFrom,
  date_to: filters.dateTo,
  search: filters.search,
});

const ReportViewer = ({
  report,
  reportConfig,
  filters: initialFilters = {
    dateRange: "this_month",
    reportBasis: "accrual",
    compareWith: "none",
  },
  onRunReport,
  viewMode = "Table",
  onViewModeChange,
  onBack,
  companyName = "HRMS",
  baseCurrency = "INR",
  budgetOptions = [],
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // --- UI State ---
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [chartType, setChartType] = useState("bar");

  // --- Filter State (Draft vs Applied) ---
  const [draftFilters, setDraftFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);

  useEffect(() => {
    const normalized = {
      ...initialFilters,
      dateRange: normalizeDateRange(initialFilters.dateRange),
      reportBasis: normalizeBasis(initialFilters.reportBasis),
      compareWith: normalizeCompareWith(initialFilters.compareWith),
    };
    setDraftFilters(normalized);
    setAppliedFilters(normalized);
  }, [initialFilters]);

  // Clear stale data when switching reports
  useEffect(() => {
    dispatch(clearAllReportData());
  }, [dispatch, report?.name]);

  // --- Redux: Reports Slice ---
  const {
    // existing
    pnlData,
    pnlOptions,
    accountantOptions,
    generalLedgerData,
    accountTypeSummaryData,
    detailedLedgerData,
    trialBalanceData,
    // new — data
    pnlSchedule3Data,
    cashFlowStatementData,
    balanceSheetData,
    horizontalBalanceSheetData,
    balanceSheetSchedule3Data,
    cashFlowForecastingData,
    // new — options
    pnlSchedule3Options,
    cashFlowOptions,
    balanceSheetOptions,
    horizontalBalanceSheetOptions,
    balanceSheetSchedule3Options,
    cashFlowForecastOptions,
    horizontalPnlData,
    bizPerfData,
    movementEquityData,
    horizontalPnlOptions,
    bizPerfOptions,
    movementEquityOptions,
    // sales
    salesOptions,
    salesByCustomerData,
    salesByItemData,
    salesBySalespersonData,
    salesSummaryData,
    salesChannelSyncData,
    // receivables
    receivablesOptions,
    arAgingSummaryData,
    arAgingDetailsData,
    invoiceDetailsData,
    salesOrderDetailsData,
    deliveryChallanDetailsData,
    quoteDetailsData,
    quoteItemDetailsData,
    customerBalanceSummaryData,
    receivableSummaryData,
    receivableDetailsData,
    // retention
    retentionOptions,
    renewalFailuresData,
    // payments received
    paymentsReceivedOptions,
    paymentsReceivedData,
    timeToGetPaidData,
    creditNoteDetailsData,
    refundHistoryData,
    recurringInvoiceOptions,
    recurringInvoiceData,
    // payables
    payablesOptions,
    vendorBalanceSummaryData,
    apAgingSummaryData,
    apAgingDetailsData,
    billDetailsData,
    vendorCreditDetailsData,
    paymentsMadeData,
    payablesRefundHistoryData,
    purchaseOrderDetailsData,
    purchaseOrdersByVendorData,
    purchaseOrderByItemData,
    payableSummaryData,
    payableDetailsData,
    // taxes
    taxesOptions,
    tdsSummaryData,
    tdsReceivableSummaryData,
    tcsPayableSummaryData,
    // purchases
    purchasesOptions,
    purchasesByVendorData,
    purchasesByItemData,
    expenseDetailsData,
    expensesByCategoryData,
    expensesByCustomerData,
    expensesByProjectData,
    expensesByEmployeeData,
    billableExpenseDetailsData,
    // banking
    bankingOptions,
    reconciliationStatusData,
    projectsOptions,
    projectDetailsData,
    projectsCostSummaryData,
    projectsRevenueSummaryData,
    projectsPerformanceSummaryData,
    timesheetDetailsData,
    timesheetProfitabilitySummaryData,
    projectSummaryData,
    budgetsOptions,
    budgetVsActualsData,
    currencyOptions,
    realizedGainOrLossData,
    unrealizedGainOrLossData,
    activityOptions,
    systemMailsData,
    activityLogsData,
    exceptionReportData,
    portalActivitiesData,
    customerReviewsData,
    apiUsageData,
    automationOptions,
    scheduledDateWorkflowRulesData,
    scheduledTimeWorkflowActionsData,
    workflowExecutionLogsData,
    accountTransactionsData,
    accountTypeTransactionsData,
    dayBookData,
    journalReportData,
    // UI
    loading: reportLoading,
    exporting,
    error: reportError,
  } = useSelector((state) => state.accountReports || {});

  // Fetch form options based on the selected report
  useEffect(() => {
    if (!report) return;
    switch (report.name) {
      case "Profit and Loss":
        if (!pnlOptions) dispatch(fetchPnlFormOptions());
        break;
      case "Account Type Summary":
      case "General Ledger":
      case "Detailed General Ledger":
      case "Trial Balance":
      case "Account Transactions":
      case "Account Type Transactions":
      case "Day Book":
      case "Journal Report":
        if (!accountantOptions) dispatch(fetchAccountantFormOptions());
        break;
      case "Profit and Loss (Schedule III)":
        if (!pnlSchedule3Options) dispatch(fetchPnlSchedule3FormOptions());
        break;
      case "Cash Flow Statement":
        if (!cashFlowOptions) dispatch(fetchCashFlowFormOptions());
        break;
      case "Balance Sheet":
        if (!balanceSheetOptions) dispatch(fetchBalanceSheetFormOptions());
        break;
      case "Horizontal Balance Sheet":
        if (!horizontalBalanceSheetOptions)
          dispatch(fetchHorizontalBalanceSheetFormOptions());
        break;
      case "Balance Sheet (Schedule III)":
        if (!balanceSheetSchedule3Options)
          dispatch(fetchBalanceSheetSchedule3FormOptions());
        break;
      case "Cash Flow Forecasting":
        if (!cashFlowForecastOptions)
          dispatch(fetchCashFlowForecastFormOptions());
        break;
      case "Horizontal Profit and Loss":
        if (!horizontalPnlOptions) dispatch(fetchHorizontalPnlFormOptions());
        break;
      case "Business Performance Ratios":
        if (!bizPerfOptions) dispatch(fetchBizPerfFormOptions());
        break;
      case "Movement of Equity":
        if (!movementEquityOptions) dispatch(fetchMovementEquityFormOptions());
        break;
      case "Sales by Customer":
      case "Sales by Item":
      case "Sales by Salesperson":
      case "Sales Summary":
      case "Sales Channel Integrations Sync Summary":
        if (!salesOptions) dispatch(fetchSalesFormOptions());
        break;
      case "AR Aging Summary":
      case "AR Aging Details":
      case "Invoice Details":
      case "Sales Order Details":
      case "Delivery Challan Details":
      case "Quote Details":
      case "Quote Item Details":
      case "Customer Balance Summary":
      case "Receivable Summary":
      case "Receivable Details":
        if (!receivablesOptions) dispatch(fetchReceivablesFormOptions());
        break;
      case "Renewal Failures":
        if (!retentionOptions) dispatch(fetchRetentionFormOptions());
        break;
      case "Payments Received":
      case "Time to Get Paid":
      case "Credit Note Details":
      case "Refund History":
        if (report.category !== "Payables" && !paymentsReceivedOptions) {
          dispatch(fetchPaymentsReceivedFormOptions());
        }
        break;
      case "Recurring Invoice Details":
        if (!recurringInvoiceOptions)
          dispatch(fetchRecurringInvoiceFormOptions());
        break;
      case "Vendor Balance Summary":
      case "AP Aging Summary":
      case "AP Aging Details":
      case "Bill Details":
      case "Vendor Credit Details":
      case "Payments Made":
      case "Refund History (Payables)":
      case "Purchase Order Details":
      case "Purchase Orders by Vendor":
      case "Purchase Order by Item":
      case "Payable Summary":
      case "Payable Details":
        if (!payablesOptions) dispatch(fetchPayablesFormOptions());
        break;
      case "TDS Summary":
      case "TDS Receivable Summary":
      case "TCS Payable Summary":
        if (!taxesOptions) dispatch(fetchTaxesFormOptions());
        break;
      case "Purchases by Vendor":
      case "Purchases by Item":
      case "Expense Details":
      case "Expenses by Category":
      case "Expenses by Customer":
      case "Expenses by Project":
      case "Expenses by Employee":
      case "Billable Expense Details":
        if (!purchasesOptions) dispatch(fetchPurchasesFormOptions());
        break;
      case "Reconciliation Status":
        if (!bankingOptions) dispatch(fetchBankingFormOptions());
        break;
      case "Project Details":
      case "Projects Cost Summary":
      case "Projects Revenue Summary":
      case "Projects Performance Summary":
      case "Timesheet Details":
      case "Timesheet Profitability Summary":
      case "Project Summary":
        if (!projectsOptions) dispatch(fetchProjectsFormOptions());
        break;
      case "Budget vs Actuals":
        if (!budgetsOptions) dispatch(fetchBudgetsFormOptions());
        break;
      case "Realized Gain/Loss":
      case "Unrealized Gain/Loss":
        if (!currencyOptions) dispatch(fetchCurrencyFormOptions());
        break;
      case "System Mails":
      case "Activity Logs & Audit Trail":
      case "Exception Report":
      case "Portal Activities":
      case "Customer Reviews":
      case "API Usage":
        if (!activityOptions) dispatch(fetchActivityFormOptions());
        break;
      case "Scheduled Date Based Workflow Rules":
      case "Scheduled Time Based Workflow Actions":
      case "Workflow Execution Logs":
        if (!automationOptions) dispatch(fetchAutomationFormOptions());
        break;
      default:
        break;
    }
  }, [
    dispatch,
    report?.name,
    report?.category,
    pnlOptions,
    accountantOptions,
    pnlSchedule3Options,
    cashFlowOptions,
    balanceSheetOptions,
    horizontalBalanceSheetOptions,
    balanceSheetSchedule3Options,
    cashFlowForecastOptions,
    horizontalPnlOptions,
    bizPerfOptions,
    movementEquityOptions,
    salesOptions,
    receivablesOptions,
    retentionOptions,
    paymentsReceivedOptions,
    recurringInvoiceOptions,
    payablesOptions,
    taxesOptions,
    purchasesOptions,
    bankingOptions,
    projectsOptions,
    budgetsOptions,
    currencyOptions,
    activityOptions,
    automationOptions,
  ]);

  // Determine which options object to use for the dropdowns
  const currentOptions = (() => {
    if (!report) return null;
    switch (report.name) {
      case "Profit and Loss":
        return pnlOptions;
      case "Profit and Loss (Schedule III)":
        return pnlSchedule3Options;
      case "Cash Flow Statement":
        return cashFlowOptions;
      case "Balance Sheet":
        return balanceSheetOptions;
      case "Horizontal Balance Sheet":
        return horizontalBalanceSheetOptions;
      case "Balance Sheet (Schedule III)":
        return balanceSheetSchedule3Options;
      case "Cash Flow Forecasting":
        return cashFlowForecastOptions;
      case "Horizontal Profit and Loss":
        return horizontalPnlOptions;
      case "Business Performance Ratios":
        return bizPerfOptions;
      case "Movement of Equity":
        return movementEquityOptions;
      case "Sales by Customer":
      case "Sales by Item":
      case "Sales by Salesperson":
      case "Sales Summary":
      case "Sales Channel Integrations Sync Summary":
        return salesOptions;
      case "AR Aging Summary":
      case "AR Aging Details":
      case "Invoice Details":
      case "Sales Order Details":
      case "Delivery Challan Details":
      case "Quote Details":
      case "Quote Item Details":
      case "Customer Balance Summary":
      case "Receivable Summary":
      case "Receivable Details":
        return receivablesOptions;
      case "Renewal Failures":
        return retentionOptions;
      case "Payments Received":
      case "Time to Get Paid":
      case "Credit Note Details":
      case "Refund History":
        return report.category !== "Payables"
          ? paymentsReceivedOptions
          : accountantOptions;
      case "Recurring Invoice Details":
        return recurringInvoiceOptions;
      case "Vendor Balance Summary":
      case "AP Aging Summary":
      case "AP Aging Details":
      case "Bill Details":
      case "Vendor Credit Details":
      case "Payments Made":
      case "Refund History (Payables)":
      case "Purchase Order Details":
      case "Purchase Orders by Vendor":
      case "Purchase Order by Item":
      case "Payable Summary":
      case "Payable Details":
        return payablesOptions;
      case "TDS Summary":
      case "TDS Receivable Summary":
      case "TCS Payable Summary":
        return taxesOptions;
      case "Purchases by Vendor":
      case "Purchases by Item":
      case "Expense Details":
      case "Expenses by Category":
      case "Expenses by Customer":
      case "Expenses by Project":
      case "Expenses by Employee":
      case "Billable Expense Details":
        return purchasesOptions;
      case "Reconciliation Status":
        return bankingOptions;
      case "Project Details":
      case "Projects Cost Summary":
      case "Projects Revenue Summary":
      case "Projects Performance Summary":
      case "Timesheet Details":
      case "Timesheet Profitability Summary":
      case "Project Summary":
        return projectsOptions;
      case "Budget vs Actuals":
        return budgetsOptions;
      case "Realized Gain/Loss":
      case "Unrealized Gain/Loss":
        return currencyOptions;
      case "System Mails":
      case "Activity Logs & Audit Trail":
      case "Exception Report":
      case "Portal Activities":
      case "Customer Reviews":
      case "API Usage":
        return activityOptions;
      case "Scheduled Date Based Workflow Rules":
      case "Scheduled Time Based Workflow Actions":
      case "Workflow Execution Logs":
        return automationOptions;
      case "Account Type Summary":
      case "General Ledger":
      case "Detailed General Ledger":
      case "Trial Balance":
      case "Account Transactions":
      case "Account Type Transactions":
      case "Day Book":
      case "Journal Report":
        return accountantOptions;
    }
  })();

  // Fetch live data based on APPLIED filters
  useEffect(() => {
    if (!report) return;

    const params = {
      date_range: normalizeDateRange(appliedFilters.dateRange),
      basis: normalizeBasis(appliedFilters.reportBasis),
      compare_with: normalizeCompareWith(appliedFilters.compareWith),
    };

    switch (report.name) {
      case "Profit and Loss":
        dispatch(fetchProfitAndLoss(params));
        break;
      case "Account Type Summary":
        dispatch(fetchAccountTypeSummary(params));
        break;
      case "General Ledger":
        dispatch(fetchGeneralLedger(params));
        break;
      case "Detailed General Ledger":
        dispatch(fetchDetailedGeneralLedger(params));
        break;
      case "Horizontal Profit and Loss":
        dispatch(fetchHorizontalPnl(params));
        break;
      case "Business Performance Ratios":
        dispatch(fetchBusinessPerformance(params));
        break;
      case "Movement of Equity":
        dispatch(fetchMovementEquity(params));
        break;
      case "Trial Balance":
        dispatch(
          fetchTrialBalance({
            date_range: appliedFilters.dateRange || "today",
            basis: appliedFilters.reportBasis,
            compare_with: appliedFilters.compareWith,
          }),
        );
        break;
      case "Profit and Loss (Schedule III)":
        dispatch(fetchPnlSchedule3(params));
        break;
      case "Cash Flow Statement":
        dispatch(fetchCashFlowStatement(params));
        break;
      case "Balance Sheet":
        dispatch(fetchBalanceSheet(params));
        break;
      case "Horizontal Balance Sheet":
        dispatch(fetchHorizontalBalanceSheet(params));
        break;
      case "Balance Sheet (Schedule III)":
        dispatch(fetchBalanceSheetSchedule3(params));
        break;
      case "Cash Flow Forecasting":
        dispatch(fetchCashFlowForecasting(params));
        break;
      case "Sales by Customer":
        dispatch(
          fetchSalesByCustomer(buildSalesParams(appliedFilters, report.name)),
        );
        break;
      case "Sales by Item":
        dispatch(
          fetchSalesByItem(buildSalesParams(appliedFilters, report.name)),
        );
        break;
      case "Sales by Salesperson":
        dispatch(
          fetchSalesBySalesperson(
            buildSalesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Sales Summary":
        dispatch(
          fetchSalesSummary(buildSalesParams(appliedFilters, report.name)),
        );
        break;
      case "Sales Channel Integrations Sync Summary":
        dispatch(
          fetchSalesChannelSyncSummary(
            buildSalesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "AR Aging Summary":
        dispatch(
          fetchArAgingSummary(
            buildReceivablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "AR Aging Details":
        dispatch(
          fetchArAgingDetails(
            buildReceivablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Invoice Details":
        dispatch(
          fetchInvoiceDetails(
            buildReceivablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Sales Order Details":
        dispatch(
          fetchSalesOrderDetails(
            buildReceivablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Delivery Challan Details":
        dispatch(
          fetchDeliveryChallanDetails(
            buildReceivablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Quote Details":
        dispatch(
          fetchQuoteDetails(
            buildReceivablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Quote Item Details":
        dispatch(
          fetchQuoteItemDetails(
            buildReceivablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Customer Balance Summary":
        dispatch(
          fetchCustomerBalanceSummary(
            buildReceivablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Receivable Summary":
        dispatch(
          fetchReceivableSummary(
            buildReceivablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Receivable Details":
        dispatch(
          fetchReceivableDetails(
            buildReceivablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Renewal Failures":
        dispatch(
          fetchRenewalFailures(buildRenewalFailuresParams(appliedFilters)),
        );
        break;
      case "Payments Received":
        dispatch(
          fetchPaymentsReceived(
            buildPaymentsReceivedParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Time to Get Paid":
        dispatch(
          fetchTimeToGetPaid(
            buildPaymentsReceivedParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Credit Note Details":
        dispatch(
          fetchCreditNoteDetails(
            buildPaymentsReceivedParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Refund History":
        if (report.category !== "Payables") {
          dispatch(
            fetchRefundHistory(
              buildPaymentsReceivedParams(appliedFilters, report.name),
            ),
          );
        }
        break;
      case "Recurring Invoice Details":
        dispatch(
          fetchRecurringInvoiceDetails({
            date_range: normalizeDateRange(appliedFilters.dateRange),
            date_by: appliedFilters.dateBy,
            group_by: appliedFilters.groupBy || "none",
            status: appliedFilters.status,
            frequency: appliedFilters.frequency,
            customer_id: appliedFilters.customerId,
            salesperson_id: appliedFilters.salespersonId,
            currency: appliedFilters.currency,
            search: appliedFilters.search,
          }),
        );
        break;
      case "Vendor Balance Summary":
        dispatch(
          fetchVendorBalanceSummary(
            buildPayablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "AP Aging Summary":
        dispatch(
          fetchApAgingSummary(buildPayablesParams(appliedFilters, report.name)),
        );
        break;
      case "AP Aging Details":
        dispatch(
          fetchApAgingDetails(buildPayablesParams(appliedFilters, report.name)),
        );
        break;
      case "Bill Details":
        dispatch(
          fetchBillDetails(buildPayablesParams(appliedFilters, report.name)),
        );
        break;
      case "Vendor Credit Details":
        dispatch(
          fetchVendorCreditDetails(
            buildPayablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Payments Made":
        dispatch(
          fetchPaymentsMade(buildPayablesParams(appliedFilters, report.name)),
        );
        break;
      case "Refund History (Payables)":
        dispatch(
          fetchPayablesRefundHistory(
            buildPayablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Purchase Order Details":
        dispatch(
          fetchPurchaseOrderDetails(
            buildPayablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Purchase Orders by Vendor":
        dispatch(
          fetchPurchaseOrdersByVendor(
            buildPayablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Purchase Order by Item":
        dispatch(
          fetchPurchaseOrderByItem(
            buildPayablesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Payable Summary":
        dispatch(
          fetchPayableSummary(buildPayablesParams(appliedFilters, report.name)),
        );
        break;
      case "Payable Details":
        dispatch(
          fetchPayableDetails(buildPayablesParams(appliedFilters, report.name)),
        );
        break;
      case "TDS Summary":
        dispatch(
          fetchTdsSummary(buildTaxesParams(appliedFilters, report.name)),
        );
        break;
      case "TDS Receivable Summary":
        dispatch(
          fetchTdsReceivableSummary(
            buildTaxesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "TCS Payable Summary":
        dispatch(
          fetchTcsPayableSummary(buildTaxesParams(appliedFilters, report.name)),
        );
        break;
      case "Purchases by Vendor":
        dispatch(
          fetchPurchasesByVendor(
            buildPurchasesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Purchases by Item":
        dispatch(
          fetchPurchasesByItem(
            buildPurchasesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Expense Details":
        dispatch(
          fetchExpenseDetails(
            buildPurchasesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Expenses by Category":
        dispatch(
          fetchExpensesByCategory(
            buildPurchasesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Expenses by Customer":
        dispatch(
          fetchExpensesByCustomer(
            buildPurchasesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Expenses by Project":
        dispatch(
          fetchExpensesByProject(
            buildPurchasesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Expenses by Employee":
        dispatch(
          fetchExpensesByEmployee(
            buildPurchasesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Billable Expense Details":
        dispatch(
          fetchBillableExpenseDetails(
            buildPurchasesParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Reconciliation Status":
        dispatch(
          fetchReconciliationStatus(
            buildBankingParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Project Details":
        dispatch(
          fetchProjectDetails(buildProjectsParams(appliedFilters, report.name)),
        );
        break;
      case "Projects Cost Summary":
        dispatch(
          fetchProjectsCostSummary(
            buildProjectsParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Projects Revenue Summary":
        dispatch(
          fetchProjectsRevenueSummary(
            buildProjectsParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Projects Performance Summary":
        dispatch(
          fetchProjectsPerformanceSummary(
            buildProjectsParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Timesheet Details":
        dispatch(
          fetchTimesheetDetails(
            buildProjectsParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Timesheet Profitability Summary":
        dispatch(
          fetchTimesheetProfitabilitySummary(
            buildProjectsParams(appliedFilters, report.name),
          ),
        );
        break;
      case "Project Summary":
        dispatch(
          fetchProjectSummary(buildProjectsParams(appliedFilters, report.name)),
        );
        break;
      case "Budget vs Actuals":
        dispatch(fetchBudgetVsActuals(buildBudgetsParams(appliedFilters)));
        break;
      case "Realized Gain/Loss":
        dispatch(fetchRealizedGainOrLoss(buildCurrencyParams(appliedFilters)));
        break;
      case "Unrealized Gain/Loss":
        dispatch(
          fetchUnrealizedGainOrLoss(buildCurrencyParams(appliedFilters)),
        );
        break;
      case "System Mails":
        dispatch(fetchSystemMails(buildActivityParams(appliedFilters)));
        break;
      case "Activity Logs & Audit Trail":
        dispatch(fetchActivityLogs(buildActivityParams(appliedFilters)));
        break;
      case "Exception Report":
        dispatch(fetchExceptionReport(buildActivityParams(appliedFilters)));
        break;
      case "Portal Activities":
        dispatch(fetchPortalActivities(buildActivityParams(appliedFilters)));
        break;
      case "Customer Reviews":
        dispatch(fetchCustomerReviews(buildActivityParams(appliedFilters)));
        break;
      case "API Usage":
        dispatch(fetchApiUsage(buildActivityParams(appliedFilters)));
        break;
      case "Scheduled Date Based Workflow Rules":
        dispatch(
          fetchScheduledDateWorkflowRules(
            buildAutomationParams(appliedFilters),
          ),
        );
        break;
      case "Scheduled Time Based Workflow Actions":
        dispatch(
          fetchScheduledTimeWorkflowActions(
            buildAutomationParams(appliedFilters),
          ),
        );
        break;
      case "Workflow Execution Logs":
        dispatch(
          fetchWorkflowExecutionLogs(buildAutomationParams(appliedFilters)),
        );
        break;
      case "Account Transactions":
        dispatch(fetchAccountTransactions(params));
        break;
      case "Account Type Transactions":
        dispatch(fetchAccountTypeTransactions(params));
        break;
      case "Day Book":
        dispatch(fetchDayBook(params));
        break;
      case "Journal Report":
        dispatch(fetchJournalReport(params));
        break;
      default:
        break;
    }
  }, [dispatch, report, appliedFilters]);

  if (!report) return null;

  const reportType = reportConfig?.type || "vertical_statement";
  const isSalesReport = Boolean(SALES_EXPORT_SLUG_MAP[report.name]);
  const isReceivablesReport = Boolean(RECEIVABLES_EXPORT_SLUG_MAP[report.name]);
  const isRecurringInvoiceReport = report.name === "Recurring Invoice Details";
  const isRetentionReport = report.name === "Renewal Failures";
  const isPaymentsReceivedReport = isPaymentsReceivedReportMatch(report);
  const isPayablesReport = isPayablesReportMatch(report);
  const isTaxesReport = isTaxesReportMatch(report);
  const isPurchasesReport = isPurchasesReportMatch(report);
  const isBankingReport = isBankingReportMatch(report);

  const isAgingReport =
    report.name === "AR Aging Summary" || report.name === "AR Aging Details";

  const activePaymentsReceivedData =
    report.name === "Payments Received"
      ? paymentsReceivedData
      : report.name === "Time to Get Paid"
        ? timeToGetPaidData
        : report.name === "Credit Note Details"
          ? creditNoteDetailsData
          : report.name === "Refund History" && report.category !== "Payables"
            ? refundHistoryData
            : null;

  const activeSalesData =
    report.name === "Sales by Customer"
      ? salesByCustomerData
      : report.name === "Sales by Item"
        ? salesByItemData
        : report.name === "Sales by Salesperson"
          ? salesBySalespersonData
          : report.name === "Sales Summary"
            ? salesSummaryData
            : report.name === "Sales Channel Integrations Sync Summary"
              ? salesChannelSyncData
              : null;

  const activeReceivablesData =
    report.name === "AR Aging Summary"
      ? arAgingSummaryData
      : report.name === "AR Aging Details"
        ? arAgingDetailsData
        : report.name === "Invoice Details"
          ? invoiceDetailsData
          : report.name === "Sales Order Details"
            ? salesOrderDetailsData
            : report.name === "Delivery Challan Details"
              ? deliveryChallanDetailsData
              : report.name === "Quote Details"
                ? quoteDetailsData
                : report.name === "Quote Item Details"
                  ? quoteItemDetailsData
                  : report.name === "Customer Balance Summary"
                    ? customerBalanceSummaryData
                    : report.name === "Receivable Summary"
                      ? receivableSummaryData
                      : report.name === "Receivable Details"
                        ? receivableDetailsData
                        : null;

  const activePayablesData =
    report.name === "Vendor Balance Summary"
      ? vendorBalanceSummaryData
      : report.name === "AP Aging Summary"
        ? apAgingSummaryData
        : report.name === "AP Aging Details"
          ? apAgingDetailsData
          : report.name === "Bill Details"
            ? billDetailsData
            : report.name === "Vendor Credit Details"
              ? vendorCreditDetailsData
              : report.name === "Payments Made"
                ? paymentsMadeData
                : report.name === "Refund History (Payables)"
                  ? payablesRefundHistoryData
                  : report.name === "Purchase Order Details"
                    ? purchaseOrderDetailsData
                    : report.name === "Purchase Orders by Vendor"
                      ? purchaseOrdersByVendorData
                      : report.name === "Purchase Order by Item"
                        ? purchaseOrderByItemData
                        : report.name === "Payable Summary"
                          ? payableSummaryData
                          : report.name === "Payable Details"
                            ? payableDetailsData
                            : null;

  const activeTaxesData =
    report.name === "TDS Summary"
      ? tdsSummaryData
      : report.name === "TDS Receivable Summary"
        ? tdsReceivableSummaryData
        : report.name === "TCS Payable Summary"
          ? tcsPayableSummaryData
          : null;

  const activePurchasesData =
    report.name === "Purchases by Vendor"
      ? purchasesByVendorData
      : report.name === "Purchases by Item"
        ? purchasesByItemData
        : report.name === "Expense Details"
          ? expenseDetailsData
          : report.name === "Expenses by Category"
            ? expensesByCategoryData
            : report.name === "Expenses by Customer"
              ? expensesByCustomerData
              : report.name === "Expenses by Project"
                ? expensesByProjectData
                : report.name === "Expenses by Employee"
                  ? expensesByEmployeeData
                  : report.name === "Billable Expense Details"
                    ? billableExpenseDetailsData
                    : null;

  const activeBankingData =
    report.name === "Reconciliation Status" ? reconciliationStatusData : null;

  const periodLabel =
    report.name === "Profit and Loss" && pnlData?.display_period
      ? pnlData.display_period
      : activeSalesData?.display_period
        ? activeSalesData.display_period
        : activeReceivablesData?.display_period
          ? activeReceivablesData.display_period
          : isRetentionReport && renewalFailuresData?.display_period
            ? renewalFailuresData.display_period
            : isPaymentsReceivedReport &&
                activePaymentsReceivedData?.display_period
              ? activePaymentsReceivedData.display_period
              : reportConfig?.periodLabel || "From 01/12/2026 to 31/12/2026";

  const isProjectsReport = isProjectsReportMatch(report);
  const isBudgetsReport = isBudgetsReportMatch(report);
  const isCurrencyReport = isCurrencyReportMatch(report);

  const activeProjectsData =
    report.name === "Project Details"
      ? projectDetailsData
      : report.name === "Projects Cost Summary"
        ? projectsCostSummaryData
        : report.name === "Projects Revenue Summary"
          ? projectsRevenueSummaryData
          : report.name === "Projects Performance Summary"
            ? projectsPerformanceSummaryData
            : report.name === "Timesheet Details"
              ? timesheetDetailsData
              : report.name === "Timesheet Profitability Summary"
                ? timesheetProfitabilitySummaryData
                : report.name === "Project Summary"
                  ? projectSummaryData
                  : null;

  const activeBudgetsData =
    report.name === "Budget vs Actuals" ? budgetVsActualsData : null;

  const activeCurrencyData =
    report.name === "Realized Gain/Loss"
      ? realizedGainOrLossData
      : report.name === "Unrealized Gain/Loss"
        ? unrealizedGainOrLossData
        : null;

  const isActivityReport = isActivityReportMatch(report);
  const isAutomationReport = isAutomationReportMatch(report);

  const activeActivityData =
    report.name === "System Mails"
      ? systemMailsData
      : report.name === "Activity Logs & Audit Trail"
        ? activityLogsData
        : report.name === "Exception Report"
          ? exceptionReportData
          : report.name === "Portal Activities"
            ? portalActivitiesData
            : report.name === "Customer Reviews"
              ? customerReviewsData
              : report.name === "API Usage"
                ? apiUsageData
                : null;

  const activeAutomationData =
    report.name === "Scheduled Date Based Workflow Rules"
      ? scheduledDateWorkflowRulesData
      : report.name === "Scheduled Time Based Workflow Actions"
        ? scheduledTimeWorkflowActionsData
        : report.name === "Workflow Execution Logs"
          ? workflowExecutionLogsData
          : null;

  // --- Chart data ---
  const chartBars = [];
  const pnlStyleChart =
    (report.name === "Profit and Loss" && pnlData?.chart) ||
    (report.name === "Profit and Loss (Schedule III)" &&
      pnlSchedule3Data?.chart);

  if (pnlStyleChart?.labels) {
    pnlStyleChart.labels.forEach((label, idx) => {
      chartBars.push({
        label,
        value: pnlStyleChart.net_profit_loss?.[idx] || 0,
      });
    });
  } else {
    const arrayStyleChart =
      (report.name === "Cash Flow Statement" && cashFlowStatementData?.chart) ||
      (report.name === "Balance Sheet" && balanceSheetData?.chart) ||
      (report.name === "Horizontal Balance Sheet" &&
        horizontalBalanceSheetData?.chart) ||
      (report.name === "Cash Flow Forecasting" &&
        cashFlowForecastingData?.chart) ||
      (report.name === "Business Performance Ratios" && bizPerfData?.chart) ||
      (report.name === "Movement of Equity" && movementEquityData?.chart) ||
      (isSalesReport && activeSalesData?.chart_data) ||
      (isReceivablesReport &&
        (activeReceivablesData?.chart_data || activeReceivablesData?.chart)) ||
      (isPayablesReport &&
        (activePayablesData?.chart_data || activePayablesData?.chart)) ||
      (isRecurringInvoiceReport &&
        (recurringInvoiceData?.chart_data || recurringInvoiceData?.chart)) ||
      (isRetentionReport &&
        (renewalFailuresData?.chart_data || renewalFailuresData?.chart)) ||
      (isTaxesReport &&
        (activeTaxesData?.chart_data || activeTaxesData?.chart)) ||
      (isPurchasesReport &&
        (activePurchasesData?.chart_data || activePurchasesData?.chart)) ||
      (isBankingReport &&
        (activeBankingData?.chart_data || activeBankingData?.chart)) ||
      (isProjectsReport &&
        (activeProjectsData?.chart_data || activeProjectsData?.chart)) ||
      (isBudgetsReport &&
        (activeBudgetsData?.chart_data || activeBudgetsData?.chart)) ||
      (isCurrencyReport &&
        (activeCurrencyData?.chart_data || activeCurrencyData?.chart)) ||
      (isActivityReport &&
        (activeActivityData?.chart_data || activeActivityData?.chart)) ||
      (isAutomationReport &&
        (activeAutomationData?.chart_data || activeAutomationData?.chart)) ||
      (isPaymentsReceivedReport &&
        (activePaymentsReceivedData?.chart_data ||
          activePaymentsReceivedData?.chart));

    if (Array.isArray(arrayStyleChart)) {
      chartBars.push(
        ...arrayStyleChart.map((item) => ({
          label:
            item.label ??
            item.name ??
            item.period_label ??
            item.channel_name ??
            "",
          value: Number(
            item.value ??
              item.total_sales ??
              item.sales ??
              item.amount ??
              item.total_syncs ??
              0,
          ),
        })),
      );
    } else if (arrayStyleChart?.labels) {
      const vals =
        arrayStyleChart.values ||
        arrayStyleChart.total_sales ||
        arrayStyleChart.sales ||
        arrayStyleChart.amounts ||
        [];
      arrayStyleChart.labels.forEach((label, idx) => {
        chartBars.push({ label, value: Number(vals[idx] || 0) });
      });
    } else {
      chartBars.push(...(reportConfig?.chart || []));
    }
  }

  const hasChartData = chartBars.length > 0;
  const values = chartBars.map((b) => b.value);
  const maxVal = Math.max(...values, 0);
  const minVal = Math.min(...values, 0);
  const maxAbsVal = Math.max(Math.abs(maxVal), Math.abs(minVal), 1);

  const currentSections =
    pnlData?.sections || reportConfig?.sections || fallbackPnlData;

  // --- Handlers ---
  const handleDraftFilterChange = (key, value) => {
    setDraftFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleRunReport = () => {
    setAppliedFilters(draftFilters);
    if (onRunReport) onRunReport(report.id, draftFilters);
  };

  const handleExport = async (format) => {
    const normalizeFormat = (f) => {
      if (!f) return null;
      const s = String(f).toLowerCase();
      if (s === "pdf") return "pdf";
      if (s === "excel" || s === "xlsx") return "xlsx";
      if (s === "csv") return "csv";
      return null;
    };

    const normalized = normalizeFormat(format);
    if (!normalized) {
      console.warn("[ReportViewer] Unsupported export format:", format);
      return;
    }

    const params = {
      date_range: normalizeDateRange(appliedFilters.dateRange),
      basis: normalizeBasis(appliedFilters.reportBasis),
      compare_with: normalizeCompareWith(appliedFilters.compareWith),
    };

    try {
      let res;

      switch (report.name) {
        case "Profit and Loss":
          if (normalized === "pdf") {
            res = await dispatch(exportPnlPdf(params)).unwrap();
          } else if (normalized === "xlsx") {
            res = await dispatch(exportPnlExcel(params)).unwrap();
          } else {
            return;
          }
          break;
        case "Profit and Loss (Schedule III)":
          res = await dispatch(
            exportPnlSchedule3({ params, format: normalized }),
          ).unwrap();
          break;
        case "Cash Flow Statement":
          res = await dispatch(
            exportCashFlowStatement({ params, format: normalized }),
          ).unwrap();
          break;
        case "Balance Sheet":
          res = await dispatch(
            exportBalanceSheet({ params, format: normalized }),
          ).unwrap();
          break;
        case "Horizontal Balance Sheet":
          res = await dispatch(
            exportHorizontalBalanceSheet({ params, format: normalized }),
          ).unwrap();
          break;
        case "Balance Sheet (Schedule III)":
          res = await dispatch(
            exportBalanceSheetSchedule3({ params, format: normalized }),
          ).unwrap();
          break;
        case "Cash Flow Forecasting":
          res = await dispatch(
            exportCashFlowForecasting({ params, format: normalized }),
          ).unwrap();
          break;
        case "Horizontal Profit and Loss":
          res = await dispatch(
            exportHorizontalPnl({ params, format: normalized }),
          ).unwrap();
          break;
        case "Business Performance Ratios":
          res = await dispatch(
            exportBusinessPerformance({ params, format: normalized }),
          ).unwrap();
          break;
        case "Movement of Equity":
          res = await dispatch(
            exportMovementEquity({ params, format: normalized }),
          ).unwrap();
          break;
        default: {
          const salesSlug = SALES_EXPORT_SLUG_MAP[report.name];
          if (salesSlug) {
            res = await dispatch(
              exportSalesReport({
                slug: salesSlug,
                params: buildSalesParams(appliedFilters, report.name),
                format: normalized,
              }),
            ).unwrap();
            break;
          }
          const receivablesSlug = RECEIVABLES_EXPORT_SLUG_MAP[report.name];
          if (receivablesSlug) {
            const receivablesParams = buildReceivablesParams(
              appliedFilters,
              report.name,
            );
            const dispatchMap = {
              "Quote Details": exportQuoteDetails,
              "Quote Item Details": exportQuoteItemDetails,
              "Customer Balance Summary": exportCustomerBalanceSummary,
              "Receivable Summary": exportReceivableSummary,
              "Receivable Details": exportReceivableDetails,
            };
            const thunk = dispatchMap[report.name];
            if (thunk) {
              res = await dispatch(
                thunk({ params: receivablesParams, format: normalized }),
              ).unwrap();
            } else {
              res = await dispatch(
                exportReceivablesReport({
                  slug: receivablesSlug,
                  params: receivablesParams,
                  format: normalized,
                }),
              ).unwrap();
            }
            break;
          }
          if (isRetentionReport) {
            res = await dispatch(
              exportRenewalFailures({
                params: buildRenewalFailuresParams(appliedFilters),
                format: normalized,
              }),
            ).unwrap();
            break;
          }
          if (isRecurringInvoiceReport) {
            res = await dispatch(
              exportRecurringInvoiceDetails({
                params: {
                  date_range: normalizeDateRange(appliedFilters.dateRange),
                  date_by: appliedFilters.dateBy,
                  group_by: appliedFilters.groupBy || "none",
                  status: appliedFilters.status,
                  frequency: appliedFilters.frequency,
                  customer_id: appliedFilters.customerId,
                  salesperson_id: appliedFilters.salespersonId,
                  currency: appliedFilters.currency,
                  search: appliedFilters.search,
                },
                format: normalized,
              }),
            ).unwrap();
            break;
          }
          if (isPaymentsReceivedReport) {
            res = await dispatch(
              exportPaymentsReceivedReport({
                slug: PAYMENTS_RECEIVED_SLUG_MAP[report.name],
                params: buildPaymentsReceivedParams(
                  appliedFilters,
                  report.name,
                ),
                format: normalized,
              }),
            ).unwrap();
            break;
          }
          if (isPayablesReport) {
            const payablesParams = buildPayablesParams(
              appliedFilters,
              report.name,
            );
            const dispatchMap = {
              "Vendor Balance Summary": exportVendorBalanceSummary,
              "AP Aging Summary": exportApAgingSummary,
              "AP Aging Details": exportApAgingDetails,
              "Bill Details": exportBillDetails,
              "Vendor Credit Details": exportVendorCreditDetails,
              "Payments Made": exportPaymentsMade,
              "Refund History (Payables)": exportPayablesRefundHistory,
              "Purchase Order Details": exportPurchaseOrderDetails,
              "Purchase Orders by Vendor": exportPurchaseOrdersByVendor,
              "Purchase Order by Item": exportPurchaseOrderByItem,
              "Payable Summary": exportPayableSummary,
              "Payable Details": exportPayableDetails,
            };
            const thunk = dispatchMap[report.name];
            if (thunk) {
              res = await dispatch(
                thunk({ params: payablesParams, format: normalized }),
              ).unwrap();
              break;
            }
          }
          if (isTaxesReport) {
            const taxesParams = buildTaxesParams(appliedFilters, report.name);
            const dispatchMap = {
              "TDS Summary": exportTdsSummary,
              "TDS Receivable Summary": exportTdsReceivableSummary,
              "TCS Payable Summary": exportTcsPayableSummary,
            };
            const thunk = dispatchMap[report.name];
            if (thunk) {
              res = await dispatch(
                thunk({ params: taxesParams, format: normalized }),
              ).unwrap();
              break;
            }
          }
          if (isPurchasesReport) {
            const purchasesParams = buildPurchasesParams(
              appliedFilters,
              report.name,
            );
            const dispatchMap = {
              "Purchases by Vendor": exportPurchasesByVendor,
              "Purchases by Item": exportPurchasesByItem,
              "Expense Details": exportExpenseDetails,
              "Expenses by Category": exportExpensesByCategory,
              "Expenses by Customer": exportExpensesByCustomer,
              "Expenses by Project": exportExpensesByProject,
              "Expenses by Employee": exportExpensesByEmployee,
              "Billable Expense Details": exportBillableExpenseDetails,
            };
            const thunk = dispatchMap[report.name];
            if (thunk) {
              res = await dispatch(
                thunk({ params: purchasesParams, format: normalized }),
              ).unwrap();
              break;
            }
          }
          if (isBankingReport) {
            const bankingParams = buildBankingParams(
              appliedFilters,
              report.name,
            );
            const dispatchMap = {
              "Reconciliation Status": exportReconciliationStatus,
            };
            const thunk = dispatchMap[report.name];
            if (thunk) {
              res = await dispatch(
                thunk({ params: bankingParams, format: normalized }),
              ).unwrap();
              break;
            }
          }
          if (isProjectsReport) {
            const p = buildProjectsParams(appliedFilters, report.name);
            const map = {
              "Project Details": exportProjectDetails,
              "Projects Cost Summary": exportProjectsCostSummary,
              "Projects Revenue Summary": exportProjectsRevenueSummary,
              "Projects Performance Summary": exportProjectsPerformanceSummary,
              "Timesheet Details": exportTimesheetDetails,
              "Timesheet Profitability Summary":
                exportTimesheetProfitabilitySummary,
              "Project Summary": exportProjectSummary,
            };
            const thunk = map[report.name];
            if (thunk) {
              res = await dispatch(
                thunk({ params: p, format: normalized }),
              ).unwrap();
              break;
            }
          }
          if (isBudgetsReport) {
            res = await dispatch(
              exportBudgetVsActuals({
                params: buildBudgetsParams(appliedFilters),
                format: normalized,
              }),
            ).unwrap();
            break;
          }
          if (isCurrencyReport) {
            const map = {
              "Realized Gain/Loss": exportRealizedGainOrLoss,
              "Unrealized Gain/Loss": exportUnrealizedGainOrLoss,
            };
            const thunk = map[report.name];
            if (thunk) {
              res = await dispatch(
                thunk({
                  params: buildCurrencyParams(appliedFilters),
                  format: normalized,
                }),
              ).unwrap();
              break;
            }
          }
          if (isActivityReport) {
            const p = buildActivityParams(appliedFilters);
            const map = {
              "System Mails": exportSystemMails,
              "Activity Logs & Audit Trail": exportActivityLogs,
              "Exception Report": exportExceptionReport,
              "Portal Activities": exportPortalActivities,
              "Customer Reviews": exportCustomerReviews,
              "API Usage": exportApiUsage,
            };
            const thunk = map[report.name];
            if (thunk) {
              res = await dispatch(
                thunk({ params: p, format: normalized }),
              ).unwrap();
              break;
            }
          }
          if (isAutomationReport) {
            const p = buildAutomationParams(appliedFilters);
            const map = {
              "Scheduled Date Based Workflow Rules":
                exportScheduledDateWorkflowRules,
              "Scheduled Time Based Workflow Actions":
                exportScheduledTimeWorkflowActions,
              "Workflow Execution Logs": exportWorkflowExecutionLogs,
            };
            const thunk = map[report.name];
            if (thunk) {
              res = await dispatch(
                thunk({ params: p, format: normalized }),
              ).unwrap();
              break;
            }
          }
          const endpoint = ACCOUNTANT_EXPORT_ENDPOINT_MAP[report.name];
          if (!endpoint) {
            console.warn("[ReportViewer] No export endpoint for:", report.name);
            return;
          }
          res = await dispatch(
            exportAccountantReport({
              endpoint,
              params,
              format: normalized,
            }),
          ).unwrap();
        }
      }

      const url = window.URL.createObjectURL(res.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.filename || `report.${normalized}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setIsExportModalOpen(false);
    } catch (err) {
      console.error("[ReportViewer] Export failed:", err);
    }
  };

  const exportRecordCount = (() => {
    switch (report.name) {
      case "Profit and Loss":
        return pnlData?.rows?.length || 0;
      case "General Ledger":
        return generalLedgerData?.rows?.length || 0;
      case "Account Type Summary":
        return accountTypeSummaryData?.rows?.length || 0;
      case "Detailed General Ledger":
        return detailedLedgerData?.rows?.length || 0;
      case "Trial Balance":
        return trialBalanceData?.rows?.length || 0;
      case "Profit and Loss (Schedule III)":
        return pnlSchedule3Data?.rows?.length || 0;
      case "Cash Flow Statement":
        return cashFlowStatementData?.rows?.length || 0;
      case "Balance Sheet":
        return balanceSheetData?.rows?.length || 0;
      case "Horizontal Balance Sheet":
        return (
          (horizontalBalanceSheetData?.leftRows?.length || 0) +
          (horizontalBalanceSheetData?.rightRows?.length || 0)
        );
      case "Balance Sheet (Schedule III)":
        return balanceSheetSchedule3Data?.rows?.length || 0;
      case "Cash Flow Forecasting":
        return cashFlowForecastingData?.rows?.length || 0;
      case "Horizontal Profit and Loss":
        return (
          (horizontalPnlData?.leftRows?.length || 0) +
          (horizontalPnlData?.rightRows?.length || 0)
        );
      case "Business Performance Ratios":
        return bizPerfData?.rows?.length || 0;
      case "Movement of Equity":
        return movementEquityData?.rows?.length || 0;
      case "Sales by Customer":
        return salesByCustomerData?.rows?.length || 0;
      case "Sales by Item":
        return salesByItemData?.rows?.length || 0;
      case "Sales by Salesperson":
        return salesBySalespersonData?.rows?.length || 0;
      case "Sales Summary":
        return salesSummaryData?.rows?.length || 0;
      case "Sales Channel Integrations Sync Summary":
        return salesChannelSyncData?.rows?.length || 0;
      case "AR Aging Summary":
        return arAgingSummaryData?.rows?.length || 0;
      case "AR Aging Details":
        return arAgingDetailsData?.rows?.length || 0;
      case "Invoice Details":
        return invoiceDetailsData?.rows?.length || 0;
      case "Sales Order Details":
        return salesOrderDetailsData?.rows?.length || 0;
      case "Delivery Challan Details":
        return deliveryChallanDetailsData?.rows?.length || 0;
      case "Quote Details":
        return quoteDetailsData?.rows?.length || 0;
      case "Quote Item Details":
        return quoteItemDetailsData?.rows?.length || 0;
      case "Customer Balance Summary":
        return customerBalanceSummaryData?.rows?.length || 0;
      case "Receivable Summary":
        return receivableSummaryData?.rows?.length || 0;
      case "Receivable Details":
        return receivableDetailsData?.rows?.length || 0;
      case "Renewal Failures":
        return renewalFailuresData?.rows?.length || 0;
      case "Payments Received":
        return paymentsReceivedData?.rows?.length || 0;
      case "Time to Get Paid":
        return timeToGetPaidData?.rows?.length || 0;
      case "Credit Note Details":
        return creditNoteDetailsData?.rows?.length || 0;
      case "Refund History":
        return report.category !== "Payables"
          ? refundHistoryData?.rows?.length || 0
          : 0;
      case "Recurring Invoice Details":
        return recurringInvoiceData?.rows?.length || 0;
      case "Vendor Balance Summary":
        return vendorBalanceSummaryData?.rows?.length || 0;
      case "AP Aging Summary":
        return apAgingSummaryData?.rows?.length || 0;
      case "AP Aging Details":
        return apAgingDetailsData?.rows?.length || 0;
      case "Bill Details":
        return billDetailsData?.rows?.length || 0;
      case "Vendor Credit Details":
        return vendorCreditDetailsData?.rows?.length || 0;
      case "Payments Made":
        return paymentsMadeData?.rows?.length || 0;
      case "Refund History (Payables)":
        return payablesRefundHistoryData?.rows?.length || 0;
      case "Purchase Order Details":
        return purchaseOrderDetailsData?.rows?.length || 0;
      case "Purchase Orders by Vendor":
        return purchaseOrdersByVendorData?.rows?.length || 0;
      case "Purchase Order by Item":
        return purchaseOrderByItemData?.rows?.length || 0;
      case "Payable Summary":
        return payableSummaryData?.rows?.length || 0;
      case "Payable Details":
        return payableDetailsData?.rows?.length || 0;
      case "TDS Summary":
        return tdsSummaryData?.rows?.length || 0;
      case "TDS Receivable Summary":
        return tdsReceivableSummaryData?.rows?.length || 0;
      case "TCS Payable Summary":
        return tcsPayableSummaryData?.rows?.length || 0;
      case "Purchases by Vendor":
        return purchasesByVendorData?.rows?.length || 0;
      case "Purchases by Item":
        return purchasesByItemData?.rows?.length || 0;
      case "Expense Details":
        return expenseDetailsData?.rows?.length || 0;
      case "Expenses by Category":
        return expensesByCategoryData?.rows?.length || 0;
      case "Expenses by Customer":
        return expensesByCustomerData?.rows?.length || 0;
      case "Expenses by Project":
        return expensesByProjectData?.rows?.length || 0;
      case "Expenses by Employee":
        return expensesByEmployeeData?.rows?.length || 0;
      case "Billable Expense Details":
        return billableExpenseDetailsData?.rows?.length || 0;
      case "Reconciliation Status":
        return reconciliationStatusData?.rows?.length || 0;
      case "Project Details":
        return projectDetailsData?.rows?.length || 0;
      case "Projects Cost Summary":
        return projectsCostSummaryData?.rows?.length || 0;
      case "Projects Revenue Summary":
        return projectsRevenueSummaryData?.rows?.length || 0;
      case "Projects Performance Summary":
        return projectsPerformanceSummaryData?.rows?.length || 0;
      case "Timesheet Details":
        return timesheetDetailsData?.rows?.length || 0;
      case "Timesheet Profitability Summary":
        return timesheetProfitabilitySummaryData?.rows?.length || 0;
      case "Project Summary":
        return projectSummaryData?.rows?.length || 0;
      case "Budget vs Actuals":
        return budgetVsActualsData?.rows?.length || 0;
      case "Realized Gain/Loss":
        return realizedGainOrLossData?.rows?.length || 0;
      case "Unrealized Gain/Loss":
        return unrealizedGainOrLossData?.rows?.length || 0;
      case "System Mails":
        return systemMailsData?.rows?.length || 0;
      case "Activity Logs & Audit Trail":
        return activityLogsData?.rows?.length || 0;
      case "Exception Report":
        return exceptionReportData?.rows?.length || 0;
      case "Portal Activities":
        return portalActivitiesData?.rows?.length || 0;
      case "Customer Reviews":
        return customerReviewsData?.rows?.length || 0;
      case "API Usage":
        return apiUsageData?.rows?.length || 0;
      case "Scheduled Date Based Workflow Rules":
        return scheduledDateWorkflowRulesData?.rows?.length || 0;
      case "Scheduled Time Based Workflow Actions":
        return scheduledTimeWorkflowActionsData?.rows?.length || 0;
      case "Workflow Execution Logs":
        return workflowExecutionLogsData?.rows?.length || 0;
      case "Account Transactions":
        return accountTransactionsData?.rows?.length || 0;
      case "Account Type Transactions":
        return accountTypeTransactionsData?.rows?.length || 0;
      case "Day Book":
        return dayBookData?.rows?.length || 0;
      case "Journal Report":
        return journalReportData?.rows?.length || 0;
      default:
        return 0;
    }
  })();

  const exportFormats =
    report.name === "Profit and Loss"
      ? ["pdf", "xlsx"]
      : ["pdf", "xlsx", "csv"];

  // --- Chart renderer ---
  const renderChart = () => {
    if (reportLoading) {
      return (
        <div className="h-64 sm:h-80 flex items-center justify-center text-gray-500">
          <Loader2 className="animate-spin text-green-500 mr-2" size={20} />
          Loading chart data...
        </div>
      );
    }
    if (chartBars.length === 0) {
      return (
        <div className="h-64 sm:h-80 flex items-center justify-center border-b border-l border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
          No chart data available for the selected period.
        </div>
      );
    }
    if (chartType === "bar") {
      return (
        <div className="h-64 sm:h-80 relative flex items-end border-b border-l border-gray-200 dark:border-gray-700 pb-6 pl-8 pt-4">
          <div className="absolute left-0 top-4 bottom-6 flex flex-col justify-between text-[10px] text-gray-400">
            <span>{fmtChartNum(maxVal > 0 ? maxVal : 0)}</span>
            {minVal < 0 && <span>0</span>}
            {minVal < 0 && <span>{fmtChartNum(minVal)}</span>}
          </div>
          {minVal < 0 && (
            <div
              className="absolute left-0 right-0 border-t border-dashed border-gray-300 dark:border-gray-600 z-0"
              style={{
                bottom: `${(Math.abs(minVal) / maxAbsVal) * 100 * 0.85 + 15}%`,
              }}
            />
          )}
          <div className="w-full h-full flex items-end justify-around gap-2 z-10">
            {chartBars.map((bar, idx) => {
              const isNeg = bar.value < 0;
              const pct = Math.max(2, (Math.abs(bar.value) / maxAbsVal) * 100);
              return (
                <div
                  key={idx}
                  className="flex flex-col items-center flex-1 max-w-[120px] h-full justify-end relative"
                >
                  <div
                    style={{ height: `${pct}%` }}
                    className={`w-10 sm:w-12 ${
                      isNeg ? "bg-red-400" : "bg-blue-600"
                    } rounded-t hover:opacity-80 transition-opacity relative group cursor-pointer`}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-gray-700 text-white text-[11px] py-1 px-2 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap tabular-nums z-20">
                      {fmtChartNum(bar.value)}
                    </div>
                  </div>
                  <div className="absolute -bottom-6 text-center w-full">
                    <p className="text-[10px] text-gray-600 dark:text-gray-300 font-medium truncate px-1">
                      {bar.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    if (chartType === "line") {
      const hasNegative = minVal < 0;
      const paddingY = 10;
      const chartHeight = 100 - paddingY * 2;
      const points = chartBars.map((bar, idx) => {
        const xPct =
          chartBars.length === 1 ? 50 : (idx / (chartBars.length - 1)) * 100;
        let yPct;
        if (hasNegative) {
          const range = maxVal - minVal || 1;
          yPct = paddingY + ((maxVal - bar.value) / range) * chartHeight;
        } else {
          yPct = 100 - paddingY - (bar.value / (maxVal || 1)) * chartHeight;
        }
        return { x: xPct, y: yPct, value: bar.value, label: bar.label };
      });
      const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");
      let zeroLineY = 100 - paddingY;
      if (hasNegative) {
        const range = maxVal - minVal || 1;
        zeroLineY = paddingY + (maxVal / range) * chartHeight;
      }
      return (
        <div className="h-64 sm:h-80 relative pl-8 pb-6 pt-4">
          <div className="absolute left-0 top-4 bottom-6 flex flex-col justify-between text-[10px] text-gray-400">
            <span>{fmtChartNum(maxVal)}</span>
            {hasNegative && <span>0</span>}
            {hasNegative && <span>{fmtChartNum(minVal)}</span>}
          </div>
          <div className="w-full h-full relative border-b border-l border-gray-200 dark:border-gray-700">
            <svg
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
              viewBox="0 0 100 100"
            >
              {hasNegative && (
                <line
                  x1="0"
                  y1={zeroLineY}
                  x2="100"
                  y2={zeroLineY}
                  stroke="#e5e7eb"
                  strokeWidth="0.5"
                  strokeDasharray="2"
                />
              )}
              <polyline
                points={polylinePoints}
                fill="none"
                stroke="#2563eb"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {points.map((p, idx) => (
                <g key={idx} className="group cursor-pointer">
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="1.5"
                    fill="#2563eb"
                    className="group-hover:r-2 transition-all"
                  />
                  <foreignObject
                    x={p.x - 20}
                    y={p.y - 15}
                    width="40"
                    height="20"
                    className="opacity-0 group-hover:opacity-100 transition-opacity overflow-visible pointer-events-none z-20"
                  >
                    <div className="bg-gray-900 text-white text-[10px] py-0.5 px-1.5 rounded text-center whitespace-nowrap">
                      {fmtChartNum(p.value)}
                    </div>
                  </foreignObject>
                </g>
              ))}
            </svg>
            <div className="absolute -bottom-6 left-0 w-full text-[10px] text-gray-500">
              {points.map((p, idx) => (
                <span
                  key={idx}
                  className="absolute truncate max-w-[60px] text-center"
                  style={{ left: `${p.x}%`, transform: "translateX(-50%)" }}
                >
                  {p.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      );
    }
  };

  const renderReportContent = () => {
    if (viewMode === "Chart") {
      return (
        <div className="max-w-5xl mx-auto mt-2">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-gray-50 dark:bg-gray-700/30 p-2 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-4 px-2">
              <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                <span className="text-gray-400">X-axis :</span>
                <span className="font-semibold">Date</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                <span className="text-gray-400">Y-axis :</span>
                <span className="font-semibold">
                  {report.name === "Profit and Loss"
                    ? "Net Profit/Loss"
                    : "Value"}
                </span>
              </div>
            </div>
            <div className="relative">
              <button className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors">
                {chartType === "bar" ? (
                  <BarChart2 size={14} />
                ) : (
                  <LineChart size={14} />
                )}
                {chartType === "bar" ? "Bar Chart" : "Line Chart"}
                <ChevronDown size={12} className="text-gray-400" />
              </button>
              <select
                value={chartType}
                onChange={(e) => setChartType(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              >
                <option value="bar">Bar Chart</option>
                <option value="line">Line Chart</option>
              </select>
            </div>
          </div>
          {renderChart()}
        </div>
      );
    }

    switch (report.name) {
      case "Profit and Loss":
        return <ProfitAndLossReport />;
      case "Account Type Summary":
        return <AccountTypeSummaryReport />;
      case "General Ledger":
        return <GeneralLedgerReport />;
      case "Detailed General Ledger":
        return <DetailedGeneralLedgerReport />;
      case "Trial Balance":
        return <TrialBalanceReport />;
      case "Profit and Loss (Schedule III)":
        return <PnlSchedule3Report />;
      case "Cash Flow Statement":
        return <CashFlowStatementReport />;
      case "Balance Sheet":
        return <BalanceSheetReport />;
      case "Horizontal Balance Sheet":
        return <HorizontalBalanceSheetReport />;
      case "Balance Sheet (Schedule III)":
        return <BalanceSheetSchedule3Report />;
      case "Cash Flow Forecasting":
        return <CashFlowForecastingReport />;
      case "Horizontal Profit and Loss":
        return <HorizontalPnlReport />;
      case "Business Performance Ratios":
        return <BusinessPerformanceReport />;
      case "Movement of Equity":
        return <MovementOfEquityReport />;
      case "Sales by Customer":
        return <SalesByCustomerReport />;
      case "Sales by Item":
        return <SalesByItemReport />;
      case "Sales by Salesperson":
        return <SalesBySalespersonReport />;
      case "Sales Summary":
        return <SalesSummaryReport />;
      case "Sales Channel Integrations Sync Summary":
        return <SalesChannelSyncSummaryReport />;
      case "AR Aging Summary":
        return <ArAgingSummaryReport />;
      case "AR Aging Details":
        return <ArAgingDetailsReport />;
      case "Invoice Details":
        return <InvoiceDetailsReport />;
      case "Sales Order Details":
        return <SalesOrderDetailsReport />;
      case "Delivery Challan Details":
        return <DeliveryChallanDetailsReport />;
      case "Quote Details":
        return <QuoteDetailsReport />;
      case "Quote Item Details":
        return <QuoteItemDetailsReport />;
      case "Customer Balance Summary":
        return <CustomerBalanceSummaryReport />;
      case "Receivable Summary":
        return <ReceivableSummaryReport />;
      case "Receivable Details":
        return <ReceivableDetailsReport />;
      case "Renewal Failures":
        return <RenewalFailuresReport />;
      case "Payments Received":
        return <PaymentsReceivedReport />;
      case "Time to Get Paid":
        return <TimeToGetPaidReport />;
      case "Credit Note Details":
        return <CreditNoteDetailsReport />;
      case "Refund History":
        if (report.category !== "Payables") {
          return <RefundHistoryReport />;
        }
        break;
      case "Recurring Invoice Details":
        return <RecurringInvoiceDetailsReport />;
      case "Vendor Balance Summary":
        return <VendorBalanceSummaryReport />;
      case "AP Aging Summary":
        return <ApAgingSummaryReport />;
      case "AP Aging Details":
        return <ApAgingDetailsReport />;
      case "Bill Details":
        return <BillDetailsReport />;
      case "Vendor Credit Details":
        return <VendorCreditDetailsReport />;
      case "Payments Made":
        return <PaymentsMadeReport />;
      case "Refund History (Payables)":
        return <PayablesRefundHistoryReport />;
      case "Purchase Order Details":
        return <PurchaseOrderDetailsReport />;
      case "Purchase Orders by Vendor":
        return <PurchaseOrdersByVendorReport />;
      case "Purchase Order by Item":
        return <PurchaseOrderByItemReport />;
      case "Payable Summary":
        return <PayableSummaryReport />;
      case "Payable Details":
        return <PayableDetailsReport />;
      case "TDS Summary":
        return <TdsSummaryReport />;
      case "TDS Receivable Summary":
        return <TdsReceivableSummaryReport />;
      case "TCS Payable Summary":
        return <TcsPayableSummaryReport />;
      case "Purchases by Vendor":
        return <PurchasesByVendorReport />;
      case "Purchases by Item":
        return <PurchasesByItemReport />;
      case "Expense Details":
        return <ExpenseDetailsReport />;
      case "Expenses by Category":
        return <ExpensesByCategoryReport />;
      case "Expenses by Customer":
        return <ExpensesByCustomerReport />;
      case "Expenses by Project":
        return <ExpensesByProjectReport />;
      case "Expenses by Employee":
        return <ExpensesByEmployeeReport />;
      case "Billable Expense Details":
        return <BillableExpenseDetailsReport />;
      case "Reconciliation Status":
        return <ReconciliationStatusReport />;
      case "Project Details":
        return <ProjectDetailsReport />;
      case "Projects Cost Summary":
        return <ProjectsCostSummaryReport />;
      case "Projects Revenue Summary":
        return <ProjectsRevenueSummaryReport />;
      case "Projects Performance Summary":
        return <ProjectsPerformanceSummaryReport />;
      case "Timesheet Details":
        return <TimesheetDetailsReport />;
      case "Timesheet Profitability Summary":
        return <TimesheetProfitabilitySummaryReport />;
      case "Project Summary":
        return <ProjectSummaryReport />;
      case "Budget vs Actuals":
        return <BudgetVsActualsReport />;
      case "Realized Gain/Loss":
        return <RealizedGainOrLossReport />;
      case "Unrealized Gain/Loss":
        return <UnrealizedGainOrLossReport />;
      case "System Mails":
        return <SystemMailsReport />;
      case "Activity Logs & Audit Trail":
        return <ActivityLogsReport />;
      case "Exception Report":
        return <ExceptionReport />;
      case "Portal Activities":
        return <PortalActivitiesReport />;
      case "Customer Reviews":
        return <CustomerReviewsReport />;
      case "API Usage":
        return <ApiUsageReport />;
      case "Scheduled Date Based Workflow Rules":
        return <ScheduledDateWorkflowRulesReport />;
      case "Scheduled Time Based Workflow Actions":
        return <ScheduledTimeWorkflowActionsReport />;
      case "Workflow Execution Logs":
        return <WorkflowExecutionLogsReport />;
      case "Account Transactions":
        return <AccountTransactionsReport />;
      case "Account Type Transactions":
        return <AccountTypeTransactionsReport />;
      case "Day Book":
        return <DayBookReport />;
      case "Journal Report":
        return <JournalReport />;
      default:
        break;
    }

    if (reportType === "vertical_statement") {
      return (
        <div className="max-w-4xl mx-auto overflow-x-auto">
          {reportError ? (
            <div className="flex flex-col items-center justify-center py-20 text-red-500">
              <p className="text-sm">{reportError}</p>
            </div>
          ) : (
            <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase tracking-wider">
                  <th className="px-3 py-2.5 text-left font-semibold">
                    Account
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {reportConfig?.flatRows
                  ? reportConfig.flatRows.map((row, idx) => {
                      const indentClass =
                        row.indent === 3
                          ? "pl-14"
                          : row.indent === 2
                            ? "pl-10"
                            : row.indent === 1
                              ? "pl-6"
                              : "pl-3";
                      const rowBg = row.isGrandTotal
                        ? "bg-gray-50/70 dark:bg-gray-700/30 font-semibold"
                        : row.isTotal
                          ? "bg-gray-50/40 dark:bg-gray-700/20 font-semibold"
                          : row.isHeading
                            ? "font-semibold"
                            : "hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors";
                      const textClass = row.isLink
                        ? "text-blue-600 dark:text-blue-400"
                        : row.isHeading || row.isTotal || row.isGrandTotal
                          ? "text-gray-900 dark:text-gray-100"
                          : "text-gray-700 dark:text-gray-200";
                      return (
                        <tr key={idx} className={rowBg}>
                          <td
                            className={`${indentClass} pr-3 py-2.5 ${textClass}`}
                          >
                            {row.label}
                          </td>
                          <td
                            className={`px-3 py-2.5 text-right tabular-nums ${
                              row.isLink
                                ? "text-blue-600 dark:text-blue-400"
                                : "text-gray-900 dark:text-gray-100"
                            }`}
                          >
                            {row.amount !== null && row.amount !== undefined
                              ? fmtNum(row.amount)
                              : ""}
                          </td>
                        </tr>
                      );
                    })
                  : currentSections.map((section, idx) => (
                      <React.Fragment key={idx}>
                        <tr
                          className={
                            section.isTotalRow
                              ? "font-semibold bg-gray-50/60 dark:bg-gray-700/30"
                              : "font-semibold"
                          }
                        >
                          <td className="px-3 py-2.5 text-gray-900 dark:text-gray-100">
                            {section.section || section.name}
                          </td>
                          <td className="px-3 py-2.5 text-right text-gray-900 dark:text-gray-100 tabular-nums">
                            {section.isTotalRow ? fmtNum(section.total) : ""}
                          </td>
                        </tr>
                        {section.items?.map((item, i) => (
                          <tr
                            key={i}
                            className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
                          >
                            <td className="px-6 py-2 text-gray-700 dark:text-gray-200">
                              {item.name}
                            </td>
                            <td className="px-3 py-2 text-right text-gray-700 dark:text-gray-200 tabular-nums">
                              {fmtNum(item.amount)}
                            </td>
                          </tr>
                        ))}
                        {!section.isTotalRow && (
                          <tr className="bg-gray-50/40 dark:bg-gray-700/20">
                            <td className="px-3 py-2 text-gray-700 dark:text-gray-200 font-medium">
                              Total for {section.section || section.name}
                            </td>
                            <td className="px-3 py-2 text-right text-gray-700 dark:text-gray-200 font-medium tabular-nums">
                              {fmtNum(section.total)}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
              </tbody>
            </table>
          )}
          <p className="mt-4 text-[11px] text-gray-500 flex items-center gap-1.5">
            **Amount is displayed in your base currency
            <span className="inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-green-600 text-white rounded">
              {baseCurrency}
            </span>
          </p>
        </div>
      );
    }

    return null;
  };

  const dateRangeOptions = currentOptions?.date_ranges || [
    { value: "this_month", label: "This month" },
  ];
  const basisOptions = currentOptions?.report_basis_options || [
    { value: "accrual", label: "Accrual" },
  ];
  const compareOptions = currentOptions?.compare_with_options || [
    { value: "none", label: "None" },
  ];

  return (
    <div className="w-full overflow-x-hidden">
      <div className="flex flex-wrap justify-between items-start mb-4 md:mb-6 gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-gray-100">
            {report.name}
          </h1>
          <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-1">
            {periodLabel}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onBack && (
            <GhostBtn onClick={onBack}>
              <X size={14} /> Close
            </GhostBtn>
          )}
          <GhostBtn onClick={() => window.print()}>
            <Printer size={14} /> Print
          </GhostBtn>
          <GhostBtn
            onClick={() => setIsExportModalOpen(true)}
            disabled={exporting}
          >
            {exporting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Share size={14} />
            )}
            {exporting ? "Exporting…" : "Export"}
          </GhostBtn>
        </div>
      </div>

      <Card className="mb-4 md:mb-6">
        <div className="p-3 md:p-4 flex flex-wrap items-end gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 w-full md:w-auto">
            <Filter size={14} /> Filters
          </div>

          <div className="flex-1 min-w-[160px]">
            <label className="block text-[11px] text-gray-500 mb-1">
              Date range
            </label>
            <SearchableSelect
              value={draftFilters.dateRange}
              onChange={(v) => handleDraftFilterChange("dateRange", v)}
              options={dateRangeOptions.map((o) =>
                typeof o === "string" ? { value: o, label: o } : o,
              )}
            />
          </div>

          {isProjectsReport && (
            <>
              <div className="flex-1 min-w-[180px]">
                <label className="block text-[11px] text-gray-500 mb-1">
                  Project
                </label>
                <SearchableSelect
                  value={draftFilters.projectId || ""}
                  onChange={(v) => handleDraftFilterChange("projectId", v)}
                  options={[
                    { value: "", label: "All Projects" },
                    ...(currentOptions?.projects || []).map((p) => ({
                      value: p.id,
                      label:
                        p.project_name +
                        (p.project_code ? ` (${p.project_code})` : ""),
                    })),
                  ]}
                />
              </div>

              <div className="flex-1 min-w-[180px]">
                <label className="block text-[11px] text-gray-500 mb-1">
                  Customer
                </label>
                <SearchableSelect
                  value={draftFilters.customerId || ""}
                  onChange={(v) => handleDraftFilterChange("customerId", v)}
                  options={[
                    { value: "", label: "All Customers" },
                    ...(currentOptions?.customers || []).map((c) => ({
                      value: c.id,
                      label: c.name,
                    })),
                  ]}
                />
              </div>

              <div className="flex-1 min-w-[140px]">
                <label className="block text-[11px] text-gray-500 mb-1">
                  Status
                </label>
                <SearchableSelect
                  value={draftFilters.status || "all"}
                  onChange={(v) => handleDraftFilterChange("status", v)}
                  options={(currentOptions?.statuses || ["all"]).map((s) => ({
                    value: s,
                    label: s.charAt(0).toUpperCase() + s.slice(1),
                  }))}
                />
              </div>
            </>
          )}

          {!isSalesReport &&
            !isReceivablesReport &&
            !isRetentionReport &&
            !isPaymentsReceivedReport &&
            !isRecurringInvoiceReport &&
            !isPayablesReport &&
            !isTaxesReport &&
            !isPurchasesReport &&
            !isBankingReport &&
            !isProjectsReport &&
            !isBudgetsReport &&
            !isCurrencyReport &&
            !isActivityReport &&
            !isAutomationReport && (
              <div className="flex-1 min-w-[160px]">
                <label className="block text-[11px] text-gray-500 mb-1">
                  Basis
                </label>
                <SearchableSelect
                  value={draftFilters.reportBasis}
                  onChange={(v) => handleDraftFilterChange("reportBasis", v)}
                  options={basisOptions.map((o) =>
                    typeof o === "string" ? { value: o, label: o } : o,
                  )}
                />
              </div>
            )}

          {report.name === "Sales Summary" && (
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] text-gray-500 mb-1">
                Group by
              </label>
              <SearchableSelect
                value={draftFilters.groupBy || "day"}
                onChange={(v) => handleDraftFilterChange("groupBy", v)}
                options={(
                  currentOptions?.group_by_options || [
                    { value: "day", label: "Day" },
                    { value: "week", label: "Week" },
                    { value: "month", label: "Month" },
                    { value: "quarter", label: "Quarter" },
                    { value: "year", label: "Year" },
                  ]
                ).map((o) =>
                  typeof o === "string" ? { value: o, label: o } : o,
                )}
              />
            </div>
          )}

          {report.name !== "Sales Channel Integrations Sync Summary" &&
            !isReceivablesReport &&
            !isRetentionReport &&
            !isPaymentsReceivedReport &&
            !isRecurringInvoiceReport &&
            !isPayablesReport &&
            !isTaxesReport &&
            !isPurchasesReport &&
            !isBankingReport &&
            !isProjectsReport &&
            !isBudgetsReport &&
            !isCurrencyReport &&
            !isActivityReport &&
            !isAutomationReport && (
              <div className="flex-1 min-w-[160px]">
                <label className="block text-[11px] text-gray-500 mb-1">
                  Compare with
                </label>
                <SearchableSelect
                  value={draftFilters.compareWith}
                  onChange={(v) => handleDraftFilterChange("compareWith", v)}
                  options={compareOptions.map((o) =>
                    typeof o === "string" ? { value: o, label: o } : o,
                  )}
                />
              </div>
            )}

          {isAgingReport && (
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] text-gray-500 mb-1">
                Aging By
              </label>
              <SearchableSelect
                value={draftFilters.agingBy || "due_date"}
                onChange={(v) => handleDraftFilterChange("agingBy", v)}
                options={[
                  { value: "due_date", label: "Due Date" },
                  { value: "invoice_date", label: "Invoice Date" },
                ]}
              />
            </div>
          )}

          {isRecurringInvoiceReport && (
            <>
              <div className="flex-1 min-w-[160px]">
                <label className="block text-[11px] text-gray-500 mb-1">
                  Status
                </label>
                <SearchableSelect
                  value={draftFilters.status || ""}
                  onChange={(v) => handleDraftFilterChange("status", v)}
                  options={[
                    { value: "", label: "All Statuses" },
                    ...(currentOptions?.statuses || []).map((o) =>
                      typeof o === "string" ? { value: o, label: o } : o,
                    ),
                  ]}
                />
              </div>
              <div className="flex-1 min-w-[160px]">
                <label className="block text-[11px] text-gray-500 mb-1">
                  Frequency
                </label>
                <SearchableSelect
                  value={draftFilters.frequency || ""}
                  onChange={(v) => handleDraftFilterChange("frequency", v)}
                  options={[
                    { value: "", label: "All Frequencies" },
                    ...(currentOptions?.frequencies || []).map((o) =>
                      typeof o === "string" ? { value: o, label: o } : o,
                    ),
                  ]}
                />
              </div>
              <div className="flex-1 min-w-[160px]">
                <label className="block text-[11px] text-gray-500 mb-1">
                  Group by
                </label>
                <SearchableSelect
                  value={draftFilters.groupBy || "none"}
                  onChange={(v) => handleDraftFilterChange("groupBy", v)}
                  options={(
                    currentOptions?.group_by_options || [
                      { value: "none", label: "None" },
                      { value: "customer", label: "Customer" },
                      { value: "status", label: "Status" },
                      { value: "frequency", label: "Frequency" },
                      { value: "month", label: "Month" },
                    ]
                  ).map((o) =>
                    typeof o === "string" ? { value: o, label: o } : o,
                  )}
                />
              </div>
              <div className="flex-1 min-w-[160px]">
                <label className="block text-[11px] text-gray-500 mb-1">
                  Search
                </label>
                <input
                  type="text"
                  value={draftFilters.search || ""}
                  onChange={(e) =>
                    handleDraftFilterChange("search", e.target.value)
                  }
                  placeholder="Search..."
                  className="w-full px-3 py-1.5 text-xs md:text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500/30"
                />
              </div>
            </>
          )}

          {isReceivablesReport && (
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] text-gray-500 mb-1">
                Group by
              </label>
              <SearchableSelect
                value={draftFilters.groupBy || "none"}
                onChange={(v) => handleDraftFilterChange("groupBy", v)}
                options={
                  report.name === "AR Aging Summary"
                    ? [
                        { value: "none", label: "None" },
                        { value: "salesperson", label: "Salesperson" },
                        { value: "currency", label: "Currency" },
                      ]
                    : report.name === "AR Aging Details"
                      ? [
                          { value: "none", label: "None" },
                          { value: "customer", label: "Customer" },
                          { value: "aging_interval", label: "Aging Interval" },
                          { value: "salesperson", label: "Salesperson" },
                          { value: "currency", label: "Currency" },
                        ]
                      : report.name === "Delivery Challan Details"
                        ? [
                            { value: "none", label: "None" },
                            { value: "customer", label: "Customer" },
                            { value: "status", label: "Status" },
                            { value: "challan_type", label: "Challan Type" },
                            { value: "month", label: "Month" },
                          ]
                        : [
                            { value: "none", label: "None" },
                            { value: "customer", label: "Customer" },
                            { value: "status", label: "Status" },
                            { value: "salesperson", label: "Salesperson" },
                            { value: "month", label: "Month" },
                          ]
                }
              />
            </div>
          )}

          {(isSalesReport ||
            isRetentionReport ||
            report.name === "Payments Received" ||
            report.name === "Credit Note Details") && (
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] text-gray-500 mb-1">
                Status
              </label>
              <SearchableSelect
                value={draftFilters.status || ""}
                onChange={(v) => handleDraftFilterChange("status", v)}
                options={[
                  { value: "", label: "All Statuses" },
                  ...(
                    (isRetentionReport
                      ? currentOptions?.status_options
                      : report.name === "Credit Note Details"
                        ? currentOptions?.credit_note_statuses
                        : report.name === "Payments Received"
                          ? currentOptions?.statuses
                          : report.name ===
                              "Sales Channel Integrations Sync Summary"
                            ? currentOptions?.channel_statuses
                            : currentOptions?.invoice_statuses) || []
                  ).map((o) =>
                    typeof o === "string" ? { value: o, label: o } : o,
                  ),
                ]}
              />
            </div>
          )}

          {isPaymentsReceivedReport &&
            (report.name === "Payments Received" ||
              (report.name === "Refund History" &&
                report.category !== "Payables")) && (
              <div className="flex-1 min-w-[160px]">
                <label className="block text-[11px] text-gray-500 mb-1">
                  Payment Mode
                </label>
                <SearchableSelect
                  value={draftFilters.paymentMode || ""}
                  onChange={(v) => handleDraftFilterChange("paymentMode", v)}
                  options={[
                    { value: "", label: "All Modes" },
                    ...(currentOptions?.payment_modes || []).map((o) =>
                      typeof o === "string" ? { value: o, label: o } : o,
                    ),
                  ]}
                />
              </div>
            )}

          {(isRetentionReport ||
            (isPaymentsReceivedReport && report.name !== "Time to Get Paid")) &&
            currentOptions?.group_by_options && (
              <div className="flex-1 min-w-[160px]">
                <label className="block text-[11px] text-gray-500 mb-1">
                  Group by
                </label>
                <SearchableSelect
                  value={draftFilters.groupBy || "none"}
                  onChange={(v) => handleDraftFilterChange("groupBy", v)}
                  options={(Array.isArray(currentOptions.group_by_options)
                    ? currentOptions.group_by_options
                    : currentOptions.group_by_options?.[
                        PAYMENTS_RECEIVED_SLUG_MAP[report.name]
                      ] || []
                  ).map((o) =>
                    typeof o === "string" ? { value: o, label: o } : o,
                  )}
                />
              </div>
            )}

          {report.name === "Sales Channel Integrations Sync Summary" && (
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] text-gray-500 mb-1">
                Channel Type
              </label>
              <SearchableSelect
                value={draftFilters.channelType || ""}
                onChange={(v) => handleDraftFilterChange("channelType", v)}
                options={[
                  { value: "", label: "All Channels" },
                  ...(currentOptions?.channel_types || []).map((o) =>
                    typeof o === "string" ? { value: o, label: o } : o,
                  ),
                ]}
              />
            </div>
          )}

          {((isSalesReport && report.name !== "Sales Summary") ||
            isReceivablesReport ||
            isRetentionReport ||
            isPaymentsReceivedReport) && (
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] text-gray-500 mb-1">
                Search
              </label>
              <input
                type="text"
                value={draftFilters.search || ""}
                onChange={(e) =>
                  handleDraftFilterChange("search", e.target.value)
                }
                placeholder="Search..."
                className="w-full px-3 py-1.5 text-xs md:text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500/30"
              />
            </div>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <GhostBtn
              onClick={() => {
                const reset = {
                  dateRange: "this_month",
                  reportBasis: "accrual",
                  compareWith: "none",
                  projectId: "",
                  customerId: "",
                  status: "all",
                };
                setDraftFilters(reset);
                setAppliedFilters(reset);
              }}
            >
              <RotateCcw size={14} /> Reset
            </GhostBtn>
            <button
              onClick={handleRunReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-full transition-colors"
            >
              Run Report
            </button>
          </div>
        </div>
      </Card>

      {hasChartData && (
        <div className="flex items-center gap-4 mb-3 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => onViewModeChange && onViewModeChange("Table")}
            className={`pb-2 px-1 text-sm font-medium transition-colors border-b-2 ${
              viewMode === "Table"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Table View
          </button>
          <button
            onClick={() => onViewModeChange && onViewModeChange("Chart")}
            className={`pb-2 px-1 text-sm font-medium transition-colors border-b-2 ${
              viewMode === "Chart"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Chart View
          </button>
        </div>
      )}

      <Card className="p-3 md:p-5">{renderReportContent()}</Card>

      {isExportModalOpen && (
        <ExportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          onExport={(format) => handleExport(format)}
          title={`Export ${report.name}`}
          totalRecords={exportRecordCount}
          formats={exportFormats}
          defaultFormat="pdf"
        />
      )}
    </div>
  );
};

export default ReportViewer;
