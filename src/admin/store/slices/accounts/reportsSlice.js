// src/store/slices/accounts/reportsSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../../../../utils/apiClient";

const PNL_BASE = "/admin/accounts/reports/profit-and-loss";
const ACCOUNTANT_BASE = "/admin/accounts/reports";

/* ---------- helpers ---------- */

const apiError = (err, fallback) => {
  const data = err.response?.data;
  const firstFieldError =
    data?.errors && Object.values(data.errors).flat()[0];
  return firstFieldError || data?.message || err.message || fallback;
};

const extractBlobError = async (err, fallback) => {
  const blob = err.response?.data;
  if (blob instanceof Blob) {
    try {
      const text = await blob.text();
      const json = JSON.parse(text);
      const firstFieldError =
        json?.errors && Object.values(json.errors).flat()[0];
      return firstFieldError || json?.message || fallback;
    } catch {
      return fallback;
    }
  }
  return apiError(err, fallback);
};

const extractFilename = (headers, fallback) => {
  const disposition = headers?.["content-disposition"] || "";
  const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/i);
  if (match && match[1]) return match[1].replace(/['"]/g, "").trim();
  return fallback;
};

// Strip undefined / null / "" so we don't send empty params
const cleanParams = (params = {}) => {
  const out = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") out[k] = v;
  });
  return out;
};

// Generic JSON fetch helper for the new reports
const fetchReportJson = async (url, params = {}) => {
  const { data } = await apiClient.get(url, { params: cleanParams(params) });
  return data.data ?? data;
};

// Generic blob download helper (general /export endpoint)
const fetchReportBlob = async (url, params = {}, fallbackName) => {
  const res = await apiClient.get(url, {
    params: cleanParams(params),
    responseType: "blob",
  });
  const contentType = res.headers?.["content-type"] || "";
  if (contentType.includes("application/json")) {
    const text = await res.data.text();
    try {
      const json = JSON.parse(text);
      throw new Error(
        json?.message ||
          (json?.errors && Object.values(json.errors).flat()[0]) ||
          "Export failed"
      );
    } catch (e) {
      throw new Error(e.message || "Export failed");
    }
  }
  return {
    blob: res.data,
    filename: extractFilename(res.headers, fallbackName),
  };
};

/* =====================================================================
   PROFIT & LOSS (existing)
   ===================================================================== */

export const fetchPnlFormOptions = createAsyncThunk(
  "reports/fetchPnlFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${PNL_BASE}/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load report options"));
    }
  }
);

export const fetchProfitAndLoss = createAsyncThunk(
  "reports/fetchProfitAndLoss",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(PNL_BASE, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Profit & Loss data"));
    }
  }
);

export const exportPnlPdf = createAsyncThunk(
  "reports/exportPnlPdf",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportBlob(
        `${PNL_BASE}/export/pdf`,
        params,
        "profit-and-loss.pdf"
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export PDF"));
    }
  }
);

export const exportPnlExcel = createAsyncThunk(
  "reports/exportPnlExcel",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportBlob(
        `${PNL_BASE}/export/excel`,
        params,
        "profit-and-loss.xlsx"
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export Excel"));
    }
  }
);

export const exportPnlGeneric = createAsyncThunk(
  "reports/exportPnlGeneric",
  async (params = {}, { rejectWithValue }) => {
    try {
      const format = params.format || "csv";
      return await fetchReportBlob(
        `${PNL_BASE}/export`,
        params,
        `profit-and-loss.${format}`
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export file"));
    }
  }
);

/* =====================================================================
   ACCOUNTANT REPORTS (existing 4)
   ===================================================================== */

export const fetchAccountantFormOptions = createAsyncThunk(
  "reports/fetchAccountantFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${ACCOUNTANT_BASE}/accountant/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load report options"));
    }
  }
);

export const fetchAccountTypeSummary = createAsyncThunk(
  "reports/fetchAccountTypeSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACCOUNTANT_BASE}/account-type-summary`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Account Type Summary"));
    }
  }
);

export const fetchGeneralLedger = createAsyncThunk(
  "reports/fetchGeneralLedger",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACCOUNTANT_BASE}/general-ledger`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch General Ledger"));
    }
  }
);

export const fetchDetailedGeneralLedger = createAsyncThunk(
  "reports/fetchDetailedGeneralLedger",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACCOUNTANT_BASE}/detailed-general-ledger`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Detailed General Ledger"));
    }
  }
);

export const fetchTrialBalance = createAsyncThunk(
  "reports/fetchTrialBalance",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACCOUNTANT_BASE}/trial-balance`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Trial Balance"));
    }
  }
);

export const exportAccountantReport = createAsyncThunk(
  "reports/exportAccountantReport",
  async ({ endpoint, params = {}, format = "xlsx" }, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const url = `${ACCOUNTANT_BASE}/${endpoint}/export`;
      return await fetchReportBlob(url, { ...params, format: fmt }, `${endpoint}.${fmt}`);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, `Failed to export ${endpoint} as ${format}`)
      );
    }
  }
);

/* =====================================================================
   NEW REPORTS — base for these is configurable
   ===================================================================== */

const NEW_REPORTS_BASE = "/admin/accounts/reports";

/* ----- 1. Profit and Loss (Schedule III) ----- */
const PNL_S3_SLUG = "profit-and-loss-schedule-iii";

export const fetchPnlSchedule3FormOptions = createAsyncThunk(
  "reports/fetchPnlSchedule3FormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${NEW_REPORTS_BASE}/${PNL_S3_SLUG}/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load P&L Schedule III options"));
    }
  }
);

export const fetchPnlSchedule3 = createAsyncThunk(
  "reports/fetchPnlSchedule3",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${NEW_REPORTS_BASE}/${PNL_S3_SLUG}`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch P&L Schedule III"));
    }
  }
);

export const exportPnlSchedule3 = createAsyncThunk(
  "reports/exportPnlSchedule3",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${PNL_S3_SLUG}/export`,
        { ...params, format: fmt },
        `${PNL_S3_SLUG}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export P&L Schedule III"));
    }
  }
);

/* ----- 2. Cash Flow Statement ----- */
const CASH_FLOW_SLUG = "cash-flow-statement";

export const fetchCashFlowFormOptions = createAsyncThunk(
  "reports/fetchCashFlowFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${NEW_REPORTS_BASE}/${CASH_FLOW_SLUG}/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load Cash Flow options"));
    }
  }
);

export const fetchCashFlowStatement = createAsyncThunk(
  "reports/fetchCashFlowStatement",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${NEW_REPORTS_BASE}/${CASH_FLOW_SLUG}`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Cash Flow Statement"));
    }
  }
);

export const exportCashFlowStatement = createAsyncThunk(
  "reports/exportCashFlowStatement",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${CASH_FLOW_SLUG}/export`,
        { ...params, format: fmt },
        `${CASH_FLOW_SLUG}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export Cash Flow"));
    }
  }
);

/* ----- 3. Balance Sheet ----- */
const BALANCE_SHEET_SLUG = "balance-sheet";

export const fetchBalanceSheetFormOptions = createAsyncThunk(
  "reports/fetchBalanceSheetFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${NEW_REPORTS_BASE}/${BALANCE_SHEET_SLUG}/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load Balance Sheet options"));
    }
  }
);

export const fetchBalanceSheet = createAsyncThunk(
  "reports/fetchBalanceSheet",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${NEW_REPORTS_BASE}/${BALANCE_SHEET_SLUG}`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Balance Sheet"));
    }
  }
);

export const exportBalanceSheet = createAsyncThunk(
  "reports/exportBalanceSheet",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${BALANCE_SHEET_SLUG}/export`,
        { ...params, format: fmt },
        `${BALANCE_SHEET_SLUG}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export Balance Sheet"));
    }
  }
);

/* ----- 4. Horizontal Balance Sheet ----- */
const HORIZONTAL_BS_SLUG = "horizontal-balance-sheet";

export const fetchHorizontalBalanceSheetFormOptions = createAsyncThunk(
  "reports/fetchHorizontalBalanceSheetFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${NEW_REPORTS_BASE}/${HORIZONTAL_BS_SLUG}/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load Horizontal Balance Sheet options"));
    }
  }
);

export const fetchHorizontalBalanceSheet = createAsyncThunk(
  "reports/fetchHorizontalBalanceSheet",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${NEW_REPORTS_BASE}/${HORIZONTAL_BS_SLUG}`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Horizontal Balance Sheet"));
    }
  }
);

export const exportHorizontalBalanceSheet = createAsyncThunk(
  "reports/exportHorizontalBalanceSheet",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${HORIZONTAL_BS_SLUG}/export`,
        { ...params, format: fmt },
        `${HORIZONTAL_BS_SLUG}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export Horizontal Balance Sheet"));
    }
  }
);

/* ----- 5. Balance Sheet (Schedule III) ----- */
const BALANCE_SHEET_S3_SLUG = "balance-sheet-schedule-iii";

export const fetchBalanceSheetSchedule3FormOptions = createAsyncThunk(
  "reports/fetchBalanceSheetSchedule3FormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${NEW_REPORTS_BASE}/${BALANCE_SHEET_S3_SLUG}/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load Balance Sheet Schedule III options"));
    }
  }
);

export const fetchBalanceSheetSchedule3 = createAsyncThunk(
  "reports/fetchBalanceSheetSchedule3",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${NEW_REPORTS_BASE}/${BALANCE_SHEET_S3_SLUG}`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Balance Sheet Schedule III"));
    }
  }
);

export const exportBalanceSheetSchedule3 = createAsyncThunk(
  "reports/exportBalanceSheetSchedule3",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${BALANCE_SHEET_S3_SLUG}/export`,
        { ...params, format: fmt },
        `${BALANCE_SHEET_S3_SLUG}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export Balance Sheet Schedule III"));
    }
  }
);

/* ----- 6. Cash Flow Forecasting ----- */
const CASH_FLOW_FORECAST_SLUG = "cash-flow-forecasting";

export const fetchCashFlowForecastFormOptions = createAsyncThunk(
  "reports/fetchCashFlowForecastFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${NEW_REPORTS_BASE}/${CASH_FLOW_FORECAST_SLUG}/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load Cash Flow Forecasting options"));
    }
  }
);

export const fetchCashFlowForecasting = createAsyncThunk(
  "reports/fetchCashFlowForecasting",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${NEW_REPORTS_BASE}/${CASH_FLOW_FORECAST_SLUG}`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Cash Flow Forecast"));
    }
  }
);

export const exportCashFlowForecasting = createAsyncThunk(
  "reports/exportCashFlowForecasting",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${CASH_FLOW_FORECAST_SLUG}/export`,
        { ...params, format: fmt },
        `${CASH_FLOW_FORECAST_SLUG}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export Cash Flow Forecast"));
    }
  }
);

/* ----- 7. Horizontal Profit and Loss ----- */
const HORIZONTAL_PNL_SLUG = "horizontal-profit-and-loss";

export const fetchHorizontalPnlFormOptions = createAsyncThunk(
  "reports/fetchHorizontalPnlFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${NEW_REPORTS_BASE}/${HORIZONTAL_PNL_SLUG}/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load Horizontal P&L options"));
    }
  }
);

export const fetchHorizontalPnl = createAsyncThunk(
  "reports/fetchHorizontalPnl",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${NEW_REPORTS_BASE}/${HORIZONTAL_PNL_SLUG}`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Horizontal P&L"));
    }
  }
);

export const exportHorizontalPnl = createAsyncThunk(
  "reports/exportHorizontalPnl",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${HORIZONTAL_PNL_SLUG}/export`,
        { ...params, format: fmt },
        `${HORIZONTAL_PNL_SLUG}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export Horizontal P&L"));
    }
  }
);

/* ----- 8. Business Performance Ratios ----- */
const BIZ_PERF_SLUG = "business-performance-ratios";

export const fetchBizPerfFormOptions = createAsyncThunk(
  "reports/fetchBizPerfFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${NEW_REPORTS_BASE}/${BIZ_PERF_SLUG}/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load Business Performance options"));
    }
  }
);

export const fetchBusinessPerformance = createAsyncThunk(
  "reports/fetchBusinessPerformance",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${NEW_REPORTS_BASE}/${BIZ_PERF_SLUG}`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Business Performance"));
    }
  }
);

export const exportBusinessPerformance = createAsyncThunk(
  "reports/exportBusinessPerformance",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${BIZ_PERF_SLUG}/export`,
        { ...params, format: fmt },
        `${BIZ_PERF_SLUG}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export Business Performance"));
    }
  }
);

/* ----- 9. Movement of Equity ----- */
const MOVEMENT_EQUITY_SLUG = "movement-of-equity";

export const fetchMovementEquityFormOptions = createAsyncThunk(
  "reports/fetchMovementEquityFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${NEW_REPORTS_BASE}/${MOVEMENT_EQUITY_SLUG}/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load Movement of Equity options"));
    }
  }
);

export const fetchMovementEquity = createAsyncThunk(
  "reports/fetchMovementEquity",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${NEW_REPORTS_BASE}/${MOVEMENT_EQUITY_SLUG}`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Movement of Equity"));
    }
  }
);

export const exportMovementEquity = createAsyncThunk(
  "reports/exportMovementEquity",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${MOVEMENT_EQUITY_SLUG}/export`,
        { ...params, format: fmt },
        `${MOVEMENT_EQUITY_SLUG}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(await extractBlobError(err, "Failed to export Movement of Equity"));
    }
  }
);

/* =====================================================================
   SALES REPORTS
   ===================================================================== */

const SALES_REPORTS_BASE = "/admin/accounts/reports";

export const fetchSalesFormOptions = createAsyncThunk(
  "reports/fetchSalesFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${SALES_REPORTS_BASE}/sales/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load Sales report options"));
    }
  }
);

export const fetchSalesByCustomer = createAsyncThunk(
  "reports/fetchSalesByCustomer",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${SALES_REPORTS_BASE}/sales-by-customer`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Sales by Customer"));
    }
  }
);

export const fetchSalesByItem = createAsyncThunk(
  "reports/fetchSalesByItem",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${SALES_REPORTS_BASE}/sales-by-item`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Sales by Item"));
    }
  }
);

export const fetchSalesBySalesperson = createAsyncThunk(
  "reports/fetchSalesBySalesperson",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${SALES_REPORTS_BASE}/sales-by-salesperson`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Sales by Salesperson"));
    }
  }
);

export const fetchSalesSummary = createAsyncThunk(
  "reports/fetchSalesSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${SALES_REPORTS_BASE}/sales-summary`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Sales Summary"));
    }
  }
);

export const fetchSalesChannelSyncSummary = createAsyncThunk(
  "reports/fetchSalesChannelSyncSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${SALES_REPORTS_BASE}/sales-channel-integrations-sync-summary`,
        params
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Sales Channel Sync Summary")
      );
    }
  }
);

export const exportSalesReport = createAsyncThunk(
  "reports/exportSalesReport",
  async ({ slug, params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
          ? "/export/excel"
          : "/export";
      return await fetchReportBlob(
        `${SALES_REPORTS_BASE}/${slug}${exportPath}`,
        params,
        `${slug}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, `Failed to export ${slug} as ${format}`)
      );
    }
  }
);

/* =====================================================================
   RECEIVABLES REPORTS
   ===================================================================== */

const RECEIVABLES_REPORTS_BASE = "/admin/accounts/reports";

export const fetchArAgingSummary = createAsyncThunk(
  "reports/fetchArAgingSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/ar-aging-summary`,
        params
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch AR Aging Summary")
      );
    }
  }
);

export const fetchArAgingDetails = createAsyncThunk(
  "reports/fetchArAgingDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/ar-aging-details`,
        params
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch AR Aging Details")
      );
    }
  }
);

export const fetchInvoiceDetails = createAsyncThunk(
  "reports/fetchInvoiceDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/invoice-details`,
        params
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Invoice Details"));
    }
  }
);

export const fetchSalesOrderDetails = createAsyncThunk(
  "reports/fetchSalesOrderDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/sales-order-details`,
        params
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Sales Order Details")
      );
    }
  }
);

export const fetchDeliveryChallanDetails = createAsyncThunk(
  "reports/fetchDeliveryChallanDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/delivery-challan-details`,
        params
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Delivery Challan Details")
      );
    }
  }
);

export const exportReceivablesReport = createAsyncThunk(
  "reports/exportReceivablesReport",
  async ({ slug, params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
          ? "/export/excel"
          : "/export";
      return await fetchReportBlob(
        `${RECEIVABLES_REPORTS_BASE}/${slug}${exportPath}`,
        params,
        `${slug}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, `Failed to export ${slug} as ${format}`)
      );
    }
  }
);

/* =====================================================================
   RETENTION / RENEWAL FAILURES REPORT
   ===================================================================== */

const RETENTION_REPORTS_BASE = "/admin/accounts/reports";

export const fetchRetentionFormOptions = createAsyncThunk(
  "reports/fetchRetentionFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${RETENTION_REPORTS_BASE}/retention/form-options`
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Retention report options")
      );
    }
  }
);

export const fetchRenewalFailures = createAsyncThunk(
  "reports/fetchRenewalFailures",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RETENTION_REPORTS_BASE}/renewal-failures`,
        params
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Renewal Failures")
      );
    }
  }
);

export const exportRenewalFailures = createAsyncThunk(
  "reports/exportRenewalFailures",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
          ? "/export/excel"
          : "/export";
      return await fetchReportBlob(
        `${RETENTION_REPORTS_BASE}/renewal-failures${exportPath}`,
        params,
        `renewal-failures.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, `Failed to export Renewal Failures as ${format}`)
      );
    }
  }
);

export const resolveRenewalFailure = createAsyncThunk(
  "reports/resolveRenewalFailure",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.patch(
        `${RETENTION_REPORTS_BASE}/renewal-failures/${id}/resolve`
      );
      return { id, record: data.data ?? data };
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to resolve renewal failure")
      );
    }
  }
);

/* =====================================================================
   PAYMENTS RECEIVED REPORTS
   ===================================================================== */

const PAYMENTS_RECEIVED_REPORTS_BASE = "/admin/accounts/reports";

export const fetchPaymentsReceivedFormOptions = createAsyncThunk(
  "reports/fetchPaymentsReceivedFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${PAYMENTS_RECEIVED_REPORTS_BASE}/payments-received/form-options`
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Payments Received report options")
      );
    }
  }
);

export const fetchPaymentsReceived = createAsyncThunk(
  "reports/fetchPaymentsReceived",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYMENTS_RECEIVED_REPORTS_BASE}/payments-received`,
        params
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Payments Received")
      );
    }
  }
);

export const fetchTimeToGetPaid = createAsyncThunk(
  "reports/fetchTimeToGetPaid",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYMENTS_RECEIVED_REPORTS_BASE}/time-to-get-paid`,
        params
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Time to Get Paid")
      );
    }
  }
);

export const fetchCreditNoteDetails = createAsyncThunk(
  "reports/fetchCreditNoteDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYMENTS_RECEIVED_REPORTS_BASE}/credit-note-details`,
        params
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Credit Note Details")
      );
    }
  }
);

export const fetchRefundHistory = createAsyncThunk(
  "reports/fetchRefundHistory",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYMENTS_RECEIVED_REPORTS_BASE}/refund-history`,
        params
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Refund History"));
    }
  }
);

export const exportPaymentsReceivedReport = createAsyncThunk(
  "reports/exportPaymentsReceivedReport",
  async ({ slug, params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
          ? "/export/excel"
          : "/export";
      return await fetchReportBlob(
        `${PAYMENTS_RECEIVED_REPORTS_BASE}/${slug}${exportPath}`,
        params,
        `${slug}.${fmt}`
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, `Failed to export ${slug} as ${format}`)
      );
    }
  }
);

/* =====================================================================
   SLICE
   ===================================================================== */

const initialState = {
  // Existing
  pnlData: null,
  pnlOptions: null,
  accountantOptions: null,
  accountTypeSummaryData: null,
  generalLedgerData: null,
  detailedLedgerData: null,
  trialBalanceData: null,

  // New reports — data
  pnlSchedule3Data: null,
  cashFlowStatementData: null,
  balanceSheetData: null,
  horizontalBalanceSheetData: null,
  balanceSheetSchedule3Data: null,
  cashFlowForecastingData: null,

  // New reports — options
  pnlSchedule3Options: null,
  cashFlowOptions: null,
  balanceSheetOptions: null,
  horizontalBalanceSheetOptions: null,
  balanceSheetSchedule3Options: null,
  cashFlowForecastOptions: null,

  horizontalPnlData: null,
  bizPerfData: null,
  movementEquityData: null,

  // New reports — options
  horizontalPnlOptions: null,
  bizPerfOptions: null,
  movementEquityOptions: null,

  // Sales reports
  salesOptions: null,
  salesByCustomerData: null,
  salesByItemData: null,
  salesBySalespersonData: null,
  salesSummaryData: null,
  salesChannelSyncData: null,

  // Receivables reports
  arAgingSummaryData: null,
  arAgingDetailsData: null,
  invoiceDetailsData: null,
  salesOrderDetailsData: null,
  deliveryChallanDetailsData: null,

  // Retention / Renewal Failures
  retentionOptions: null,
  renewalFailuresData: null,
  resolvingFailureId: null,

  // Payments Received reports
  paymentsReceivedOptions: null,
  paymentsReceivedData: null,
  timeToGetPaidData: null,
  creditNoteDetailsData: null,
  refundHistoryData: null,

  // UI
  loading: false,
  exporting: false,
  optionsLoading: false,
  error: null,
};

const reportsSlice = createSlice({
  name: "reports",
  initialState,
  reducers: {
    clearPnlError: (s) => {
      s.error = null;
    },
    clearPnlData: (s) => {
      s.pnlData = null;
    },
    clearAllReportData: (s) => {
      s.pnlData = null;
      s.accountTypeSummaryData = null;
      s.generalLedgerData = null;
      s.detailedLedgerData = null;
      s.trialBalanceData = null;
      s.pnlSchedule3Data = null;
      s.cashFlowStatementData = null;
      s.balanceSheetData = null;
      s.horizontalBalanceSheetData = null;
      s.balanceSheetSchedule3Data = null;
      s.cashFlowForecastingData = null;
       s.horizontalPnlData = null;
      s.bizPerfData = null;
      s.movementEquityData = null;
      s.salesByCustomerData = null;
      s.salesByItemData = null;
      s.salesBySalespersonData = null;
      s.salesSummaryData = null;
      s.salesChannelSyncData = null;
      s.arAgingSummaryData = null;
      s.arAgingDetailsData = null;
      s.invoiceDetailsData = null;
      s.salesOrderDetailsData = null;
      s.deliveryChallanDetailsData = null;
      s.renewalFailuresData = null;
      s.resolvingFailureId = null;
      s.paymentsReceivedData = null;
      s.timeToGetPaidData = null;
      s.creditNoteDetailsData = null;
      s.refundHistoryData = null;
      s.error = null;
    },
  },
  extraReducers: (builder) => {
    /* ---- Form options ---- */
    const addOptionsCases = (thunk, optionsKey) => {
      builder
        .addCase(thunk.pending, (s) => {
          s.optionsLoading = true;
        })
        .addCase(thunk.fulfilled, (s, a) => {
          s.optionsLoading = false;
          s[optionsKey] = a.payload;
        })
        .addCase(thunk.rejected, (s, a) => {
          s.optionsLoading = false;
          s.error = a.payload;
        });
    };

    addOptionsCases(fetchPnlFormOptions, "pnlOptions");
    addOptionsCases(fetchAccountantFormOptions, "accountantOptions");
    addOptionsCases(fetchPnlSchedule3FormOptions, "pnlSchedule3Options");
    addOptionsCases(fetchCashFlowFormOptions, "cashFlowOptions");
    addOptionsCases(fetchBalanceSheetFormOptions, "balanceSheetOptions");
    addOptionsCases(fetchHorizontalBalanceSheetFormOptions, "horizontalBalanceSheetOptions");
    addOptionsCases(fetchBalanceSheetSchedule3FormOptions, "balanceSheetSchedule3Options");
    addOptionsCases(fetchCashFlowForecastFormOptions, "cashFlowForecastOptions");
    addOptionsCases(fetchHorizontalPnlFormOptions, "horizontalPnlOptions");
    addOptionsCases(fetchBizPerfFormOptions, "bizPerfOptions");
    addOptionsCases(fetchMovementEquityFormOptions, "movementEquityOptions");
    addOptionsCases(fetchSalesFormOptions, "salesOptions");
    addOptionsCases(fetchRetentionFormOptions, "retentionOptions");
    addOptionsCases(fetchPaymentsReceivedFormOptions, "paymentsReceivedOptions");


    /* ---- Fetch data ---- */
    const addFetchCases = (thunk, dataKey) => {
      builder
        .addCase(thunk.pending, (s) => {
          s.loading = true;
          s.error = null;
        })
        .addCase(thunk.fulfilled, (s, a) => {
          s.loading = false;
          s[dataKey] = a.payload;
        })
        .addCase(thunk.rejected, (s, a) => {
          s.loading = false;
          s.error = a.payload;
        });
    };

    addFetchCases(fetchProfitAndLoss, "pnlData");
    addFetchCases(fetchAccountTypeSummary, "accountTypeSummaryData");
    addFetchCases(fetchGeneralLedger, "generalLedgerData");
    addFetchCases(fetchDetailedGeneralLedger, "detailedLedgerData");
    addFetchCases(fetchTrialBalance, "trialBalanceData");
    addFetchCases(fetchPnlSchedule3, "pnlSchedule3Data");
    addFetchCases(fetchCashFlowStatement, "cashFlowStatementData");
    addFetchCases(fetchBalanceSheet, "balanceSheetData");
    addFetchCases(fetchHorizontalBalanceSheet, "horizontalBalanceSheetData");
    addFetchCases(fetchBalanceSheetSchedule3, "balanceSheetSchedule3Data");
    addFetchCases(fetchCashFlowForecasting, "cashFlowForecastingData");
     addFetchCases(fetchHorizontalPnl, "horizontalPnlData");
    addFetchCases(fetchBusinessPerformance, "bizPerfData");
    addFetchCases(fetchMovementEquity, "movementEquityData");
    addFetchCases(fetchSalesByCustomer, "salesByCustomerData");
    addFetchCases(fetchSalesByItem, "salesByItemData");
    addFetchCases(fetchSalesBySalesperson, "salesBySalespersonData");
    addFetchCases(fetchSalesSummary, "salesSummaryData");
    addFetchCases(fetchSalesChannelSyncSummary, "salesChannelSyncData");
    addFetchCases(fetchArAgingSummary, "arAgingSummaryData");
    addFetchCases(fetchArAgingDetails, "arAgingDetailsData");
    addFetchCases(fetchInvoiceDetails, "invoiceDetailsData");
    addFetchCases(fetchSalesOrderDetails, "salesOrderDetailsData");
    addFetchCases(fetchDeliveryChallanDetails, "deliveryChallanDetailsData");
    addFetchCases(fetchRenewalFailures, "renewalFailuresData");
    addFetchCases(fetchPaymentsReceived, "paymentsReceivedData");
    addFetchCases(fetchTimeToGetPaid, "timeToGetPaidData");
    addFetchCases(fetchCreditNoteDetails, "creditNoteDetailsData");
    addFetchCases(fetchRefundHistory, "refundHistoryData");

    /* ---- Exports ---- */
    const addExportCases = (thunk) => {
      builder
        .addCase(thunk.pending, (s) => {
          s.exporting = true;
          s.error = null;
        })
        .addCase(thunk.fulfilled, (s) => {
          s.exporting = false;
        })
        .addCase(thunk.rejected, (s, a) => {
          s.exporting = false;
          s.error = a.payload;
        });
    };

    addExportCases(exportPnlPdf);
    addExportCases(exportPnlExcel);
    addExportCases(exportPnlGeneric);
    addExportCases(exportAccountantReport);
    addExportCases(exportPnlSchedule3);
    addExportCases(exportCashFlowStatement);
    addExportCases(exportBalanceSheet);
    addExportCases(exportHorizontalBalanceSheet);
    addExportCases(exportBalanceSheetSchedule3);
    addExportCases(exportCashFlowForecasting);
    addExportCases(exportHorizontalPnl);
    addExportCases(exportBusinessPerformance);
    addExportCases(exportMovementEquity);
    addExportCases(exportSalesReport);
    addExportCases(exportReceivablesReport);
    addExportCases(exportRenewalFailures);
    addExportCases(exportPaymentsReceivedReport);

    builder
      .addCase(resolveRenewalFailure.pending, (s, a) => {
        s.resolvingFailureId = a.meta.arg;
        s.error = null;
      })
      .addCase(resolveRenewalFailure.fulfilled, (s, a) => {
        s.resolvingFailureId = null;
        const { id, record } = a.payload;
        if (!s.renewalFailuresData) return;
        const patchRow = (row) =>
          row.id === id
            ? {
                ...row,
                status: record?.status || "resolved",
                resolved_at: record?.resolved_at || new Date().toISOString(),
              }
            : row;
        if (Array.isArray(s.renewalFailuresData.rows)) {
          s.renewalFailuresData.rows = s.renewalFailuresData.rows.map(patchRow);
        }
        if (Array.isArray(s.renewalFailuresData.groups)) {
          s.renewalFailuresData.groups = s.renewalFailuresData.groups.map((g) => ({
            ...g,
            rows: Array.isArray(g.rows) ? g.rows.map(patchRow) : g.rows,
          }));
        }
      })
      .addCase(resolveRenewalFailure.rejected, (s, a) => {
        s.resolvingFailureId = null;
        s.error = a.payload;
      });
  },
});

export const { clearPnlError, clearPnlData, clearAllReportData } =
  reportsSlice.actions;
export default reportsSlice.reducer;