// src/store/slices/accounts/reportsSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../../../../utils/apiClient";

const PNL_BASE = "/admin/accounts/reports/profit-and-loss";
const ACCOUNTANT_BASE = "/admin/accounts/reports";

/* ---------- helpers ---------- */

const apiError = (err, fallback) => {
  const data = err.response?.data;
  const firstFieldError = data?.errors && Object.values(data.errors).flat()[0];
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
          "Export failed",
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
  },
);

export const fetchProfitAndLoss = createAsyncThunk(
  "reports/fetchProfitAndLoss",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(PNL_BASE, params);
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Profit & Loss data"),
      );
    }
  },
);

export const exportPnlPdf = createAsyncThunk(
  "reports/exportPnlPdf",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportBlob(
        `${PNL_BASE}/export/pdf`,
        params,
        "profit-and-loss.pdf",
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, "Failed to export PDF"),
      );
    }
  },
);

export const exportPnlExcel = createAsyncThunk(
  "reports/exportPnlExcel",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportBlob(
        `${PNL_BASE}/export/excel`,
        params,
        "profit-and-loss.xlsx",
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, "Failed to export Excel"),
      );
    }
  },
);

export const exportPnlGeneric = createAsyncThunk(
  "reports/exportPnlGeneric",
  async (params = {}, { rejectWithValue }) => {
    try {
      const format = params.format || "csv";
      return await fetchReportBlob(
        `${PNL_BASE}/export`,
        params,
        `profit-and-loss.${format}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, "Failed to export file"),
      );
    }
  },
);

/* =====================================================================
   ACCOUNTANT REPORTS (existing 4)
   ===================================================================== */

export const fetchAccountantFormOptions = createAsyncThunk(
  "reports/fetchAccountantFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${ACCOUNTANT_BASE}/accountant/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load report options"));
    }
  },
);

export const fetchAccountTypeSummary = createAsyncThunk(
  "reports/fetchAccountTypeSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${ACCOUNTANT_BASE}/account-type-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Account Type Summary"),
      );
    }
  },
);

export const fetchGeneralLedger = createAsyncThunk(
  "reports/fetchGeneralLedger",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACCOUNTANT_BASE}/general-ledger`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch General Ledger"));
    }
  },
);

export const fetchDetailedGeneralLedger = createAsyncThunk(
  "reports/fetchDetailedGeneralLedger",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${ACCOUNTANT_BASE}/detailed-general-ledger`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Detailed General Ledger"),
      );
    }
  },
);

export const fetchTrialBalance = createAsyncThunk(
  "reports/fetchTrialBalance",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACCOUNTANT_BASE}/trial-balance`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Trial Balance"));
    }
  },
);

export const exportAccountantReport = createAsyncThunk(
  "reports/exportAccountantReport",
  async ({ endpoint, params = {}, format = "xlsx" }, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const url = `${ACCOUNTANT_BASE}/${endpoint}/export`;
      return await fetchReportBlob(
        url,
        { ...params, format: fmt },
        `${endpoint}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export ${endpoint} as ${format}`,
        ),
      );
    }
  },
);

/* ----- Account Transactions ----- */
export const fetchAccountTransactions = createAsyncThunk(
  "reports/fetchAccountTransactions",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${ACCOUNTANT_BASE}/account-transactions`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Account Transactions"),
      );
    }
  },
);

export const exportAccountTransactions = createAsyncThunk(
  "reports/exportAccountTransactions",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
            ? "/export/excel"
            : "/export";
      return await fetchReportBlob(
        `${ACCOUNTANT_BASE}/account-transactions${exportPath}`,
        params,
        `account-transactions.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Account Transactions as ${format}`,
        ),
      );
    }
  },
);

/* ----- Account Type Transactions ----- */
export const fetchAccountTypeTransactions = createAsyncThunk(
  "reports/fetchAccountTypeTransactions",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${ACCOUNTANT_BASE}/account-type-transactions`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Account Type Transactions"),
      );
    }
  },
);

export const exportAccountTypeTransactions = createAsyncThunk(
  "reports/exportAccountTypeTransactions",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
            ? "/export/excel"
            : "/export";
      return await fetchReportBlob(
        `${ACCOUNTANT_BASE}/account-type-transactions${exportPath}`,
        params,
        `account-type-transactions.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Account Type Transactions as ${format}`,
        ),
      );
    }
  },
);

/* ----- Day Book ----- */
export const fetchDayBook = createAsyncThunk(
  "reports/fetchDayBook",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACCOUNTANT_BASE}/day-book`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Day Book"));
    }
  },
);

export const exportDayBook = createAsyncThunk(
  "reports/exportDayBook",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
            ? "/export/excel"
            : "/export";
      return await fetchReportBlob(
        `${ACCOUNTANT_BASE}/day-book${exportPath}`,
        params,
        `day-book.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, `Failed to export Day Book as ${format}`),
      );
    }
  },
);

/* ----- Journal Report ----- */
export const fetchJournalReport = createAsyncThunk(
  "reports/fetchJournalReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACCOUNTANT_BASE}/journal-report`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Journal Report"));
    }
  },
);

export const exportJournalReport = createAsyncThunk(
  "reports/exportJournalReport",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
            ? "/export/excel"
            : "/export";
      return await fetchReportBlob(
        `${ACCOUNTANT_BASE}/journal-report${exportPath}`,
        params,
        `journal-report.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Journal Report as ${format}`,
        ),
      );
    }
  },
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
      const { data } = await apiClient.get(
        `${NEW_REPORTS_BASE}/${PNL_S3_SLUG}/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load P&L Schedule III options"),
      );
    }
  },
);

export const fetchPnlSchedule3 = createAsyncThunk(
  "reports/fetchPnlSchedule3",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${NEW_REPORTS_BASE}/${PNL_S3_SLUG}`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch P&L Schedule III"));
    }
  },
);

export const exportPnlSchedule3 = createAsyncThunk(
  "reports/exportPnlSchedule3",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${PNL_S3_SLUG}/export`,
        { ...params, format: fmt },
        `${PNL_S3_SLUG}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, "Failed to export P&L Schedule III"),
      );
    }
  },
);

/* ----- 2. Cash Flow Statement ----- */
const CASH_FLOW_SLUG = "cash-flow-statement";

export const fetchCashFlowFormOptions = createAsyncThunk(
  "reports/fetchCashFlowFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${NEW_REPORTS_BASE}/${CASH_FLOW_SLUG}/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load Cash Flow options"));
    }
  },
);

export const fetchCashFlowStatement = createAsyncThunk(
  "reports/fetchCashFlowStatement",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${NEW_REPORTS_BASE}/${CASH_FLOW_SLUG}`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Cash Flow Statement"),
      );
    }
  },
);

export const exportCashFlowStatement = createAsyncThunk(
  "reports/exportCashFlowStatement",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${CASH_FLOW_SLUG}/export`,
        { ...params, format: fmt },
        `${CASH_FLOW_SLUG}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, "Failed to export Cash Flow"),
      );
    }
  },
);

/* ----- 3. Balance Sheet ----- */
const BALANCE_SHEET_SLUG = "balance-sheet";

export const fetchBalanceSheetFormOptions = createAsyncThunk(
  "reports/fetchBalanceSheetFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${NEW_REPORTS_BASE}/${BALANCE_SHEET_SLUG}/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Balance Sheet options"),
      );
    }
  },
);

export const fetchBalanceSheet = createAsyncThunk(
  "reports/fetchBalanceSheet",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${NEW_REPORTS_BASE}/${BALANCE_SHEET_SLUG}`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Balance Sheet"));
    }
  },
);

export const exportBalanceSheet = createAsyncThunk(
  "reports/exportBalanceSheet",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${BALANCE_SHEET_SLUG}/export`,
        { ...params, format: fmt },
        `${BALANCE_SHEET_SLUG}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, "Failed to export Balance Sheet"),
      );
    }
  },
);

/* ----- 4. Horizontal Balance Sheet ----- */
const HORIZONTAL_BS_SLUG = "horizontal-balance-sheet";

export const fetchHorizontalBalanceSheetFormOptions = createAsyncThunk(
  "reports/fetchHorizontalBalanceSheetFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${NEW_REPORTS_BASE}/${HORIZONTAL_BS_SLUG}/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Horizontal Balance Sheet options"),
      );
    }
  },
);

export const fetchHorizontalBalanceSheet = createAsyncThunk(
  "reports/fetchHorizontalBalanceSheet",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${NEW_REPORTS_BASE}/${HORIZONTAL_BS_SLUG}`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Horizontal Balance Sheet"),
      );
    }
  },
);

export const exportHorizontalBalanceSheet = createAsyncThunk(
  "reports/exportHorizontalBalanceSheet",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${HORIZONTAL_BS_SLUG}/export`,
        { ...params, format: fmt },
        `${HORIZONTAL_BS_SLUG}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          "Failed to export Horizontal Balance Sheet",
        ),
      );
    }
  },
);

/* ----- 5. Balance Sheet (Schedule III) ----- */
const BALANCE_SHEET_S3_SLUG = "balance-sheet-schedule-iii";

export const fetchBalanceSheetSchedule3FormOptions = createAsyncThunk(
  "reports/fetchBalanceSheetSchedule3FormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${NEW_REPORTS_BASE}/${BALANCE_SHEET_S3_SLUG}/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Balance Sheet Schedule III options"),
      );
    }
  },
);

export const fetchBalanceSheetSchedule3 = createAsyncThunk(
  "reports/fetchBalanceSheetSchedule3",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${NEW_REPORTS_BASE}/${BALANCE_SHEET_S3_SLUG}`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Balance Sheet Schedule III"),
      );
    }
  },
);

export const exportBalanceSheetSchedule3 = createAsyncThunk(
  "reports/exportBalanceSheetSchedule3",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${BALANCE_SHEET_S3_SLUG}/export`,
        { ...params, format: fmt },
        `${BALANCE_SHEET_S3_SLUG}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          "Failed to export Balance Sheet Schedule III",
        ),
      );
    }
  },
);

/* ----- 6. Cash Flow Forecasting ----- */
const CASH_FLOW_FORECAST_SLUG = "cash-flow-forecasting";

export const fetchCashFlowForecastFormOptions = createAsyncThunk(
  "reports/fetchCashFlowForecastFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${NEW_REPORTS_BASE}/${CASH_FLOW_FORECAST_SLUG}/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Cash Flow Forecasting options"),
      );
    }
  },
);

export const fetchCashFlowForecasting = createAsyncThunk(
  "reports/fetchCashFlowForecasting",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${NEW_REPORTS_BASE}/${CASH_FLOW_FORECAST_SLUG}`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Cash Flow Forecast"),
      );
    }
  },
);

export const exportCashFlowForecasting = createAsyncThunk(
  "reports/exportCashFlowForecasting",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${CASH_FLOW_FORECAST_SLUG}/export`,
        { ...params, format: fmt },
        `${CASH_FLOW_FORECAST_SLUG}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, "Failed to export Cash Flow Forecast"),
      );
    }
  },
);

/* ----- 7. Horizontal Profit and Loss ----- */
const HORIZONTAL_PNL_SLUG = "horizontal-profit-and-loss";

export const fetchHorizontalPnlFormOptions = createAsyncThunk(
  "reports/fetchHorizontalPnlFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${NEW_REPORTS_BASE}/${HORIZONTAL_PNL_SLUG}/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Horizontal P&L options"),
      );
    }
  },
);

export const fetchHorizontalPnl = createAsyncThunk(
  "reports/fetchHorizontalPnl",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${NEW_REPORTS_BASE}/${HORIZONTAL_PNL_SLUG}`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Horizontal P&L"));
    }
  },
);

export const exportHorizontalPnl = createAsyncThunk(
  "reports/exportHorizontalPnl",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${HORIZONTAL_PNL_SLUG}/export`,
        { ...params, format: fmt },
        `${HORIZONTAL_PNL_SLUG}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, "Failed to export Horizontal P&L"),
      );
    }
  },
);

/* ----- 8. Business Performance Ratios ----- */
const BIZ_PERF_SLUG = "business-performance-ratios";

export const fetchBizPerfFormOptions = createAsyncThunk(
  "reports/fetchBizPerfFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${NEW_REPORTS_BASE}/${BIZ_PERF_SLUG}/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Business Performance options"),
      );
    }
  },
);

export const fetchBusinessPerformance = createAsyncThunk(
  "reports/fetchBusinessPerformance",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${NEW_REPORTS_BASE}/${BIZ_PERF_SLUG}`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Business Performance"),
      );
    }
  },
);

export const exportBusinessPerformance = createAsyncThunk(
  "reports/exportBusinessPerformance",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${BIZ_PERF_SLUG}/export`,
        { ...params, format: fmt },
        `${BIZ_PERF_SLUG}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, "Failed to export Business Performance"),
      );
    }
  },
);

/* ----- 9. Movement of Equity ----- */
const MOVEMENT_EQUITY_SLUG = "movement-of-equity";

export const fetchMovementEquityFormOptions = createAsyncThunk(
  "reports/fetchMovementEquityFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${NEW_REPORTS_BASE}/${MOVEMENT_EQUITY_SLUG}/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Movement of Equity options"),
      );
    }
  },
);

export const fetchMovementEquity = createAsyncThunk(
  "reports/fetchMovementEquity",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${NEW_REPORTS_BASE}/${MOVEMENT_EQUITY_SLUG}`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Movement of Equity"),
      );
    }
  },
);

export const exportMovementEquity = createAsyncThunk(
  "reports/exportMovementEquity",
  async ({ params = {}, format = "pdf" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      return await fetchReportBlob(
        `${NEW_REPORTS_BASE}/${MOVEMENT_EQUITY_SLUG}/export`,
        { ...params, format: fmt },
        `${MOVEMENT_EQUITY_SLUG}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, "Failed to export Movement of Equity"),
      );
    }
  },
);

/* =====================================================================
   SALES REPORTS
   ===================================================================== */

const SALES_REPORTS_BASE = "/admin/accounts/reports";

export const fetchSalesFormOptions = createAsyncThunk(
  "reports/fetchSalesFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${SALES_REPORTS_BASE}/sales/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Sales report options"),
      );
    }
  },
);

export const fetchSalesByCustomer = createAsyncThunk(
  "reports/fetchSalesByCustomer",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${SALES_REPORTS_BASE}/sales-by-customer`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Sales by Customer"),
      );
    }
  },
);

export const fetchSalesByItem = createAsyncThunk(
  "reports/fetchSalesByItem",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${SALES_REPORTS_BASE}/sales-by-item`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Sales by Item"));
    }
  },
);

export const fetchSalesBySalesperson = createAsyncThunk(
  "reports/fetchSalesBySalesperson",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${SALES_REPORTS_BASE}/sales-by-salesperson`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Sales by Salesperson"),
      );
    }
  },
);

export const fetchSalesSummary = createAsyncThunk(
  "reports/fetchSalesSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${SALES_REPORTS_BASE}/sales-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Sales Summary"));
    }
  },
);

export const fetchSalesChannelSyncSummary = createAsyncThunk(
  "reports/fetchSalesChannelSyncSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${SALES_REPORTS_BASE}/sales-channel-integrations-sync-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Sales Channel Sync Summary"),
      );
    }
  },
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
        `${slug}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, `Failed to export ${slug} as ${format}`),
      );
    }
  },
);

/* =====================================================================
   RECEIVABLES REPORTS
   ===================================================================== */

const RECEIVABLES_REPORTS_BASE = "/admin/accounts/reports";

export const fetchReceivablesFormOptions = createAsyncThunk(
  "reports/fetchReceivablesFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${RECEIVABLES_REPORTS_BASE}/receivables/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Receivables options"),
      );
    }
  },
);

export const fetchArAgingSummary = createAsyncThunk(
  "reports/fetchArAgingSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/ar-aging-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch AR Aging Summary"));
    }
  },
);

export const fetchArAgingDetails = createAsyncThunk(
  "reports/fetchArAgingDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/ar-aging-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch AR Aging Details"));
    }
  },
);

export const fetchInvoiceDetails = createAsyncThunk(
  "reports/fetchInvoiceDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/invoice-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Invoice Details"));
    }
  },
);

export const fetchSalesOrderDetails = createAsyncThunk(
  "reports/fetchSalesOrderDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/sales-order-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Sales Order Details"),
      );
    }
  },
);

export const fetchDeliveryChallanDetails = createAsyncThunk(
  "reports/fetchDeliveryChallanDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/delivery-challan-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Delivery Challan Details"),
      );
    }
  },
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
        `${slug}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, `Failed to export ${slug} as ${format}`),
      );
    }
  },
);

/* ----- Quote Details ----- */
export const fetchQuoteDetails = createAsyncThunk(
  "reports/fetchQuoteDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/quote-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Quote Details"));
    }
  },
);

export const exportQuoteDetails = createAsyncThunk(
  "reports/exportQuoteDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
            ? "/export/excel"
            : "/export";
      return await fetchReportBlob(
        `${RECEIVABLES_REPORTS_BASE}/quote-details${exportPath}`,
        params,
        `quote-details.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Quote Details as ${format}`,
        ),
      );
    }
  },
);

/* ----- Quote Item Details ----- */
export const fetchQuoteItemDetails = createAsyncThunk(
  "reports/fetchQuoteItemDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/quote-item-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Quote Item Details"),
      );
    }
  },
);

export const exportQuoteItemDetails = createAsyncThunk(
  "reports/exportQuoteItemDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
            ? "/export/excel"
            : "/export";
      return await fetchReportBlob(
        `${RECEIVABLES_REPORTS_BASE}/quote-item-details${exportPath}`,
        params,
        `quote-item-details.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Quote Item Details as ${format}`,
        ),
      );
    }
  },
);

/* ----- Customer Balance Summary ----- */
export const fetchCustomerBalanceSummary = createAsyncThunk(
  "reports/fetchCustomerBalanceSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/customer-balance-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Customer Balance Summary"),
      );
    }
  },
);

export const exportCustomerBalanceSummary = createAsyncThunk(
  "reports/exportCustomerBalanceSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
            ? "/export/excel"
            : "/export";
      return await fetchReportBlob(
        `${RECEIVABLES_REPORTS_BASE}/customer-balance-summary${exportPath}`,
        params,
        `customer-balance-summary.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Customer Balance Summary as ${format}`,
        ),
      );
    }
  },
);

/* ----- Receivable Summary ----- */
export const fetchReceivableSummary = createAsyncThunk(
  "reports/fetchReceivableSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/receivable-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Receivable Summary"),
      );
    }
  },
);

export const exportReceivableSummary = createAsyncThunk(
  "reports/exportReceivableSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
            ? "/export/excel"
            : "/export";
      return await fetchReportBlob(
        `${RECEIVABLES_REPORTS_BASE}/receivable-summary${exportPath}`,
        params,
        `receivable-summary.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Receivable Summary as ${format}`,
        ),
      );
    }
  },
);

/* ----- Receivable Details ----- */
export const fetchReceivableDetails = createAsyncThunk(
  "reports/fetchReceivableDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/receivable-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Receivable Details"),
      );
    }
  },
);

export const exportReceivableDetails = createAsyncThunk(
  "reports/exportReceivableDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
            ? "/export/excel"
            : "/export";
      return await fetchReportBlob(
        `${RECEIVABLES_REPORTS_BASE}/receivable-details${exportPath}`,
        params,
        `receivable-details.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Receivable Details as ${format}`,
        ),
      );
    }
  },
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
        `${RETENTION_REPORTS_BASE}/retention/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Retention report options"),
      );
    }
  },
);

export const fetchRenewalFailures = createAsyncThunk(
  "reports/fetchRenewalFailures",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RETENTION_REPORTS_BASE}/renewal-failures`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Renewal Failures"));
    }
  },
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
        `renewal-failures.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Renewal Failures as ${format}`,
        ),
      );
    }
  },
);

export const resolveRenewalFailure = createAsyncThunk(
  "reports/resolveRenewalFailure",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.patch(
        `${RETENTION_REPORTS_BASE}/renewal-failures/${id}/resolve`,
      );
      return { id, record: data.data ?? data };
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to resolve renewal failure"),
      );
    }
  },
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
        `${PAYMENTS_RECEIVED_REPORTS_BASE}/payments-received/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Payments Received report options"),
      );
    }
  },
);

export const fetchPaymentsReceived = createAsyncThunk(
  "reports/fetchPaymentsReceived",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYMENTS_RECEIVED_REPORTS_BASE}/payments-received`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Payments Received"),
      );
    }
  },
);

export const fetchTimeToGetPaid = createAsyncThunk(
  "reports/fetchTimeToGetPaid",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYMENTS_RECEIVED_REPORTS_BASE}/time-to-get-paid`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Time to Get Paid"));
    }
  },
);

export const fetchCreditNoteDetails = createAsyncThunk(
  "reports/fetchCreditNoteDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYMENTS_RECEIVED_REPORTS_BASE}/credit-note-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Credit Note Details"),
      );
    }
  },
);

export const fetchRefundHistory = createAsyncThunk(
  "reports/fetchRefundHistory",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYMENTS_RECEIVED_REPORTS_BASE}/refund-history`,
        params,
      );
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Refund History"));
    }
  },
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
        `${slug}.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, `Failed to export ${slug} as ${format}`),
      );
    }
  },
);

/* =====================================================================
   RECURRING INVOICE DETAILS REPORT
   ===================================================================== */

const RECURRING_INVOICE_SLUG = "recurring-invoice-details";

export const fetchRecurringInvoiceFormOptions = createAsyncThunk(
  "reports/fetchRecurringInvoiceFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${RECEIVABLES_REPORTS_BASE}/recurring-invoices/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Recurring Invoice report options"),
      );
    }
  },
);

export const fetchRecurringInvoiceDetails = createAsyncThunk(
  "reports/fetchRecurringInvoiceDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${RECEIVABLES_REPORTS_BASE}/${RECURRING_INVOICE_SLUG}`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Recurring Invoice Details"),
      );
    }
  },
);

export const exportRecurringInvoiceDetails = createAsyncThunk(
  "reports/exportRecurringInvoiceDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format; // csv | xlsx | pdf
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
            ? "/export/excel"
            : "/export"; // CSV
      return await fetchReportBlob(
        `${RECEIVABLES_REPORTS_BASE}/${RECURRING_INVOICE_SLUG}${exportPath}`,
        params,
        `recurring-invoice-details.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Recurring Invoice Details as ${format}`,
        ),
      );
    }
  },
);

/* =====================================================================
   PAYABLES REPORTS
   ===================================================================== */

const PAYABLES_BASE = "/admin/accounts/reports/payables";

// Shared export helper: slug -> /export | /export/excel | /export/pdf
const fetchPayablesBlob = (slug, params = {}, format = "csv") => {
  const fmt = format === "excel" ? "xlsx" : format;
  const exportPath =
    fmt === "pdf"
      ? "/export/pdf"
      : fmt === "xlsx"
        ? "/export/excel"
        : "/export";
  return fetchReportBlob(
    `${PAYABLES_BASE}/${slug}${exportPath}`,
    params,
    `${slug}.${fmt}`,
  );
};

export const fetchPayablesFormOptions = createAsyncThunk(
  "reports/fetchPayablesFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${PAYABLES_BASE}/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Payables report options"),
      );
    }
  },
);

/* ----- 1. Vendor Balance Summary ----- */
export const fetchVendorBalanceSummary = createAsyncThunk(
  "reports/fetchVendorBalanceSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYABLES_BASE}/vendor-balance-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Vendor Balance Summary"),
      );
    }
  },
);

export const exportVendorBalanceSummary = createAsyncThunk(
  "reports/exportVendorBalanceSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob("vendor-balance-summary", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Vendor Balance Summary as ${format}`,
        ),
      );
    }
  },
);

/* ----- 2. AP Aging Summary ----- */
export const fetchApAgingSummary = createAsyncThunk(
  "reports/fetchApAgingSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${PAYABLES_BASE}/ap-aging-summary`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch AP Aging Summary"));
    }
  },
);

export const exportApAgingSummary = createAsyncThunk(
  "reports/exportApAgingSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob("ap-aging-summary", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export AP Aging Summary as ${format}`,
        ),
      );
    }
  },
);

/* ----- 3. AP Aging Details ----- */
export const fetchApAgingDetails = createAsyncThunk(
  "reports/fetchApAgingDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${PAYABLES_BASE}/ap-aging-details`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch AP Aging Details"));
    }
  },
);

export const exportApAgingDetails = createAsyncThunk(
  "reports/exportApAgingDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob("ap-aging-details", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export AP Aging Details as ${format}`,
        ),
      );
    }
  },
);

/* ----- 4. Bill Details ----- */
export const fetchBillDetails = createAsyncThunk(
  "reports/fetchBillDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${PAYABLES_BASE}/bill-details`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Bill Details"));
    }
  },
);

export const exportBillDetails = createAsyncThunk(
  "reports/exportBillDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob("bill-details", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Bill Details as ${format}`,
        ),
      );
    }
  },
);

/* ----- 5. Vendor Credit Details ----- */
export const fetchVendorCreditDetails = createAsyncThunk(
  "reports/fetchVendorCreditDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYABLES_BASE}/vendor-credit-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Vendor Credit Details"),
      );
    }
  },
);

export const exportVendorCreditDetails = createAsyncThunk(
  "reports/exportVendorCreditDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob("vendor-credit-details", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Vendor Credit Details as ${format}`,
        ),
      );
    }
  },
);

/* ----- 6. Payments Made ----- */
export const fetchPaymentsMade = createAsyncThunk(
  "reports/fetchPaymentsMade",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${PAYABLES_BASE}/payments-made`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Payments Made"));
    }
  },
);

export const exportPaymentsMade = createAsyncThunk(
  "reports/exportPaymentsMade",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob("payments-made", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Payments Made as ${format}`,
        ),
      );
    }
  },
);

/* ----- Payables Refund History ----- */
export const fetchPayablesRefundHistory = createAsyncThunk(
  "reports/fetchPayablesRefundHistory",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${PAYABLES_BASE}/refund-history`, params);
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Payables Refund History"),
      );
    }
  },
);

export const exportPayablesRefundHistory = createAsyncThunk(
  "reports/exportPayablesRefundHistory",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob("refund-history", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Payables Refund History as ${format}`,
        ),
      );
    }
  },
);

/* ----- Purchase Order Details ----- */
export const fetchPurchaseOrderDetails = createAsyncThunk(
  "reports/fetchPurchaseOrderDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYABLES_BASE}/purchase-order-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Purchase Order Details"),
      );
    }
  },
);

export const exportPurchaseOrderDetails = createAsyncThunk(
  "reports/exportPurchaseOrderDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob("purchase-order-details", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Purchase Order Details as ${format}`,
        ),
      );
    }
  },
);

/* ----- Purchase Orders by Vendor ----- */
export const fetchPurchaseOrdersByVendor = createAsyncThunk(
  "reports/fetchPurchaseOrdersByVendor",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYABLES_BASE}/purchase-orders-by-vendor`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Purchase Orders by Vendor"),
      );
    }
  },
);

export const exportPurchaseOrdersByVendor = createAsyncThunk(
  "reports/exportPurchaseOrdersByVendor",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob(
        "purchase-orders-by-vendor",
        params,
        format,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Purchase Orders by Vendor as ${format}`,
        ),
      );
    }
  },
);

/* ----- Purchase Order by Item ----- */
export const fetchPurchaseOrderByItem = createAsyncThunk(
  "reports/fetchPurchaseOrderByItem",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PAYABLES_BASE}/purchase-order-by-item`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Purchase Order by Item"),
      );
    }
  },
);

export const exportPurchaseOrderByItem = createAsyncThunk(
  "reports/exportPurchaseOrderByItem",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob("purchase-order-by-item", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Purchase Order by Item as ${format}`,
        ),
      );
    }
  },
);

/* ----- Payable Summary ----- */
export const fetchPayableSummary = createAsyncThunk(
  "reports/fetchPayableSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${PAYABLES_BASE}/payable-summary`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Payable Summary"));
    }
  },
);

export const exportPayableSummary = createAsyncThunk(
  "reports/exportPayableSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob("payable-summary", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Payable Summary as ${format}`,
        ),
      );
    }
  },
);

/* ----- Payable Details ----- */
export const fetchPayableDetails = createAsyncThunk(
  "reports/fetchPayableDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${PAYABLES_BASE}/payable-details`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Payable Details"));
    }
  },
);

export const exportPayableDetails = createAsyncThunk(
  "reports/exportPayableDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPayablesBlob("payable-details", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Payable Details as ${format}`,
        ),
      );
    }
  },
);

/* =====================================================================
   TAXES REPORTS
   ===================================================================== */

const TAXES_BASE = "/admin/accounts/reports";

// Shared export helper: slug -> /export | /export/excel | /export/pdf
const fetchTaxesBlob = (slug, params = {}, format = "csv") => {
  const fmt = format === "excel" ? "xlsx" : format;
  const exportPath =
    fmt === "pdf"
      ? "/export/pdf"
      : fmt === "xlsx"
        ? "/export/excel"
        : "/export";
  return fetchReportBlob(
    `${TAXES_BASE}/${slug}${exportPath}`,
    params,
    `${slug}.${fmt}`,
  );
};

export const fetchTaxesFormOptions = createAsyncThunk(
  "reports/fetchTaxesFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${TAXES_BASE}/taxes/form-options`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Taxes report options"),
      );
    }
  },
);

/* ----- 1. TDS Summary ----- */
export const fetchTdsSummary = createAsyncThunk(
  "reports/fetchTdsSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${TAXES_BASE}/tds-summary`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch TDS Summary"));
    }
  },
);

export const exportTdsSummary = createAsyncThunk(
  "reports/exportTdsSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchTaxesBlob("tds-summary", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export TDS Summary as ${format}`,
        ),
      );
    }
  },
);

/* ----- 2. TDS Receivable Summary ----- */
export const fetchTdsReceivableSummary = createAsyncThunk(
  "reports/fetchTdsReceivableSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${TAXES_BASE}/tds-receivable-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch TDS Receivable Summary"),
      );
    }
  },
);

export const exportTdsReceivableSummary = createAsyncThunk(
  "reports/exportTdsReceivableSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchTaxesBlob("tds-receivable-summary", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export TDS Receivable Summary as ${format}`,
        ),
      );
    }
  },
);

/* ----- 3. TCS Payable Summary ----- */
export const fetchTcsPayableSummary = createAsyncThunk(
  "reports/fetchTcsPayableSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${TAXES_BASE}/tcs-payable-summary`, params);
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch TCS Payable Summary"),
      );
    }
  },
);

export const exportTcsPayableSummary = createAsyncThunk(
  "reports/exportTcsPayableSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchTaxesBlob("tcs-payable-summary", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export TCS Payable Summary as ${format}`,
        ),
      );
    }
  },
);

/* =====================================================================
   PURCHASES & EXPENSES REPORTS
   ===================================================================== */

const PURCHASES_BASE = "/admin/accounts/reports";

// Shared export helper: slug -> /export | /export/excel | /export/pdf
const fetchPurchasesBlob = (slug, params = {}, format = "csv") => {
  const fmt = format === "excel" ? "xlsx" : format;
  const exportPath =
    fmt === "pdf"
      ? "/export/pdf"
      : fmt === "xlsx"
        ? "/export/excel"
        : "/export";
  return fetchReportBlob(
    `${PURCHASES_BASE}/${slug}${exportPath}`,
    params,
    `${slug}.${fmt}`,
  );
};

export const fetchPurchasesFormOptions = createAsyncThunk(
  "reports/fetchPurchasesFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${PURCHASES_BASE}/purchases-and-expenses/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Purchases & Expenses report options"),
      );
    }
  },
);

/* ----- 1. Purchases by Vendor ----- */
export const fetchPurchasesByVendor = createAsyncThunk(
  "reports/fetchPurchasesByVendor",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PURCHASES_BASE}/purchases-by-vendor`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Purchases by Vendor"),
      );
    }
  },
);

export const exportPurchasesByVendor = createAsyncThunk(
  "reports/exportPurchasesByVendor",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPurchasesBlob("purchases-by-vendor", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Purchases by Vendor as ${format}`,
        ),
      );
    }
  },
);

/* ----- 2. Purchases by Item ----- */
export const fetchPurchasesByItem = createAsyncThunk(
  "reports/fetchPurchasesByItem",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PURCHASES_BASE}/purchases-by-item`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Purchases by Item"),
      );
    }
  },
);

export const exportPurchasesByItem = createAsyncThunk(
  "reports/exportPurchasesByItem",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPurchasesBlob("purchases-by-item", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Purchases by Item as ${format}`,
        ),
      );
    }
  },
);

/* ----- 3. Expense Details ----- */
export const fetchExpenseDetails = createAsyncThunk(
  "reports/fetchExpenseDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${PURCHASES_BASE}/expense-details`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Expense Details"));
    }
  },
);

export const exportExpenseDetails = createAsyncThunk(
  "reports/exportExpenseDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPurchasesBlob("expense-details", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Expense Details as ${format}`,
        ),
      );
    }
  },
);

/* ----- 4. Expenses by Category ----- */
export const fetchExpensesByCategory = createAsyncThunk(
  "reports/fetchExpensesByCategory",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PURCHASES_BASE}/expenses-by-category`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Expenses by Category"),
      );
    }
  },
);

export const exportExpensesByCategory = createAsyncThunk(
  "reports/exportExpensesByCategory",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPurchasesBlob("expenses-by-category", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Expenses by Category as ${format}`,
        ),
      );
    }
  },
);

/* ----- Expenses by Customer ----- */
export const fetchExpensesByCustomer = createAsyncThunk(
  "reports/fetchExpensesByCustomer",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PURCHASES_BASE}/expenses-by-customer`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Expenses by Customer"),
      );
    }
  },
);

export const exportExpensesByCustomer = createAsyncThunk(
  "reports/exportExpensesByCustomer",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPurchasesBlob("expenses-by-customer", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Expenses by Customer as ${format}`,
        ),
      );
    }
  },
);

/* ----- Expenses by Project ----- */
export const fetchExpensesByProject = createAsyncThunk(
  "reports/fetchExpensesByProject",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PURCHASES_BASE}/expenses-by-project`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Expenses by Project"),
      );
    }
  },
);

export const exportExpensesByProject = createAsyncThunk(
  "reports/exportExpensesByProject",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPurchasesBlob("expenses-by-project", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Expenses by Project as ${format}`,
        ),
      );
    }
  },
);

/* ----- Expenses by Employee ----- */
export const fetchExpensesByEmployee = createAsyncThunk(
  "reports/fetchExpensesByEmployee",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PURCHASES_BASE}/expenses-by-employee`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Expenses by Employee"),
      );
    }
  },
);

export const exportExpensesByEmployee = createAsyncThunk(
  "reports/exportExpensesByEmployee",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPurchasesBlob("expenses-by-employee", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Expenses by Employee as ${format}`,
        ),
      );
    }
  },
);

/* ----- Billable Expense Details ----- */
export const fetchBillableExpenseDetails = createAsyncThunk(
  "reports/fetchBillableExpenseDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PURCHASES_BASE}/billable-expense-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Billable Expense Details"),
      );
    }
  },
);

export const exportBillableExpenseDetails = createAsyncThunk(
  "reports/exportBillableExpenseDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchPurchasesBlob(
        "billable-expense-details",
        params,
        format,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Billable Expense Details as ${format}`,
        ),
      );
    }
  },
);

/* =====================================================================
   BANKING REPORTS
   ===================================================================== */

const BANKING_BASE = "/admin/accounts/reports";

export const fetchBankingFormOptions = createAsyncThunk(
  "reports/fetchBankingFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${BANKING_BASE}/banking/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Banking report options"),
      );
    }
  },
);

/* ----- Reconciliation Status ----- */
export const fetchReconciliationStatus = createAsyncThunk(
  "reports/fetchReconciliationStatus",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${BANKING_BASE}/reconciliation-status`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Reconciliation Status"),
      );
    }
  },
);

export const exportReconciliationStatus = createAsyncThunk(
  "reports/exportReconciliationStatus",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      const fmt = format === "excel" ? "xlsx" : format;
      const exportPath =
        fmt === "pdf"
          ? "/export/pdf"
          : fmt === "xlsx"
            ? "/export/excel"
            : "/export";
      return await fetchReportBlob(
        `${BANKING_BASE}/reconciliation-status${exportPath}`,
        params,
        `reconciliation-status.${fmt}`,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Reconciliation Status as ${format}`,
        ),
      );
    }
  },
);

/* =====================================================================
   PROJECTS & TIMESHEET REPORTS
   ===================================================================== */

const PROJECTS_BASE = "/admin/accounts/reports";

const fetchProjectsBlob = (slug, params = {}, format = "csv") => {
  const fmt = format === "excel" ? "xlsx" : format;
  const exportPath =
    fmt === "pdf"
      ? "/export/pdf"
      : fmt === "xlsx"
        ? "/export/excel"
        : "/export";
  return fetchReportBlob(
    `${PROJECTS_BASE}/${slug}${exportPath}`,
    params,
    `${slug}.${fmt}`,
  );
};

export const fetchProjectsFormOptions = createAsyncThunk(
  "reports/fetchProjectsFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${PROJECTS_BASE}/projects-timesheet/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Projects & Timesheet options"),
      );
    }
  },
);

/* ----- Project Details ----- */
export const fetchProjectDetails = createAsyncThunk(
  "reports/fetchProjectDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${PROJECTS_BASE}/project-details`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Project Details"));
    }
  },
);

export const exportProjectDetails = createAsyncThunk(
  "reports/exportProjectDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchProjectsBlob("project-details", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Project Details as ${format}`,
        ),
      );
    }
  },
);

/* ----- Projects Cost Summary ----- */
export const fetchProjectsCostSummary = createAsyncThunk(
  "reports/fetchProjectsCostSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PROJECTS_BASE}/projects-cost-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Projects Cost Summary"),
      );
    }
  },
);

export const exportProjectsCostSummary = createAsyncThunk(
  "reports/exportProjectsCostSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchProjectsBlob("projects-cost-summary", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Projects Cost Summary as ${format}`,
        ),
      );
    }
  },
);

/* ----- Projects Revenue Summary ----- */
export const fetchProjectsRevenueSummary = createAsyncThunk(
  "reports/fetchProjectsRevenueSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PROJECTS_BASE}/projects-revenue-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Projects Revenue Summary"),
      );
    }
  },
);

export const exportProjectsRevenueSummary = createAsyncThunk(
  "reports/exportProjectsRevenueSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchProjectsBlob(
        "projects-revenue-summary",
        params,
        format,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Projects Revenue Summary as ${format}`,
        ),
      );
    }
  },
);

/* ----- Projects Performance Summary ----- */
export const fetchProjectsPerformanceSummary = createAsyncThunk(
  "reports/fetchProjectsPerformanceSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PROJECTS_BASE}/projects-performance-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Projects Performance Summary"),
      );
    }
  },
);

export const exportProjectsPerformanceSummary = createAsyncThunk(
  "reports/exportProjectsPerformanceSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchProjectsBlob(
        "projects-performance-summary",
        params,
        format,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Projects Performance Summary as ${format}`,
        ),
      );
    }
  },
);

/* ----- Timesheet Details ----- */
export const fetchTimesheetDetails = createAsyncThunk(
  "reports/fetchTimesheetDetails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PROJECTS_BASE}/timesheet-details`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Timesheet Details"),
      );
    }
  },
);

export const exportTimesheetDetails = createAsyncThunk(
  "reports/exportTimesheetDetails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchProjectsBlob("timesheet-details", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Timesheet Details as ${format}`,
        ),
      );
    }
  },
);

/* ----- Timesheet Profitability Summary ----- */
export const fetchTimesheetProfitabilitySummary = createAsyncThunk(
  "reports/fetchTimesheetProfitabilitySummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${PROJECTS_BASE}/timesheet-profitability-summary`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Timesheet Profitability Summary"),
      );
    }
  },
);

export const exportTimesheetProfitabilitySummary = createAsyncThunk(
  "reports/exportTimesheetProfitabilitySummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchProjectsBlob(
        "timesheet-profitability-summary",
        params,
        format,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Timesheet Profitability Summary as ${format}`,
        ),
      );
    }
  },
);

/* ----- Project Summary ----- */
export const fetchProjectSummary = createAsyncThunk(
  "reports/fetchProjectSummary",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${PROJECTS_BASE}/project-summary`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Project Summary"));
    }
  },
);

export const exportProjectSummary = createAsyncThunk(
  "reports/exportProjectSummary",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchProjectsBlob("project-summary", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Project Summary as ${format}`,
        ),
      );
    }
  },
);

/* =====================================================================
   BUDGETS REPORTS
   ===================================================================== */

const BUDGETS_BASE = "/admin/accounts/reports";

const fetchBudgetsBlob = (slug, params = {}, format = "csv") => {
  const fmt = format === "excel" ? "xlsx" : format;
  const exportPath =
    fmt === "pdf"
      ? "/export/pdf"
      : fmt === "xlsx"
        ? "/export/excel"
        : "/export";
  return fetchReportBlob(
    `${BUDGETS_BASE}/${slug}${exportPath}`,
    params,
    `${slug}.${fmt}`,
  );
};

export const fetchBudgetsFormOptions = createAsyncThunk(
  "reports/fetchBudgetsFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${BUDGETS_BASE}/budgets/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Budget report options"),
      );
    }
  },
);

export const fetchBudgetVsActuals = createAsyncThunk(
  "reports/fetchBudgetVsActuals",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${BUDGETS_BASE}/budget-vs-actuals`, params);
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Budget vs Actuals"),
      );
    }
  },
);

export const exportBudgetVsActuals = createAsyncThunk(
  "reports/exportBudgetVsActuals",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchBudgetsBlob("budget-vs-actuals", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Budget vs Actuals as ${format}`,
        ),
      );
    }
  },
);

/* =====================================================================
   CURRENCY REPORTS
   ===================================================================== */

const CURRENCY_BASE = "/admin/accounts/reports";

const fetchCurrencyBlob = (slug, params = {}, format = "csv") => {
  const fmt = format === "excel" ? "xlsx" : format;
  const exportPath =
    fmt === "pdf"
      ? "/export/pdf"
      : fmt === "xlsx"
        ? "/export/excel"
        : "/export";
  return fetchReportBlob(
    `${CURRENCY_BASE}/${slug}${exportPath}`,
    params,
    `${slug}.${fmt}`,
  );
};

export const fetchCurrencyFormOptions = createAsyncThunk(
  "reports/fetchCurrencyFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${CURRENCY_BASE}/currency/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Currency report options"),
      );
    }
  },
);

/* ----- Realized Gain/Loss ----- */
export const fetchRealizedGainOrLoss = createAsyncThunk(
  "reports/fetchRealizedGainOrLoss",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${CURRENCY_BASE}/realized-gain-or-loss`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Realized Gain/Loss"),
      );
    }
  },
);

export const exportRealizedGainOrLoss = createAsyncThunk(
  "reports/exportRealizedGainOrLoss",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchCurrencyBlob("realized-gain-or-loss", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Realized Gain/Loss as ${format}`,
        ),
      );
    }
  },
);

/* ----- Unrealized Gain/Loss ----- */
export const fetchUnrealizedGainOrLoss = createAsyncThunk(
  "reports/fetchUnrealizedGainOrLoss",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${CURRENCY_BASE}/unrealized-gain-or-loss`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Unrealized Gain/Loss"),
      );
    }
  },
);

export const exportUnrealizedGainOrLoss = createAsyncThunk(
  "reports/exportUnrealizedGainOrLoss",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchCurrencyBlob("unrealized-gain-or-loss", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Unrealized Gain/Loss as ${format}`,
        ),
      );
    }
  },
);

/* =====================================================================
   ACTIVITY REPORTS
   ===================================================================== */

const ACTIVITY_BASE = "/admin/accounts/reports";

const fetchActivityBlob = (slug, params = {}, format = "csv") => {
  const fmt = format === "excel" ? "xlsx" : format;
  const exportPath =
    fmt === "pdf"
      ? "/export/pdf"
      : fmt === "xlsx"
        ? "/export/excel"
        : "/export";
  return fetchReportBlob(
    `${ACTIVITY_BASE}/${slug}${exportPath}`,
    params,
    `${slug}.${fmt}`,
  );
};

export const fetchActivityFormOptions = createAsyncThunk(
  "reports/fetchActivityFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${ACTIVITY_BASE}/activity/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Activity report options"),
      );
    }
  },
);

/* ----- System Mails ----- */
export const fetchSystemMails = createAsyncThunk(
  "reports/fetchSystemMails",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACTIVITY_BASE}/system-mails`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch System Mails"));
    }
  },
);

export const exportSystemMails = createAsyncThunk(
  "reports/exportSystemMails",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchActivityBlob("system-mails", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export System Mails as ${format}`,
        ),
      );
    }
  },
);

/* ----- Activity Logs ----- */
export const fetchActivityLogs = createAsyncThunk(
  "reports/fetchActivityLogs",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACTIVITY_BASE}/activity-logs`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Activity Logs"));
    }
  },
);

export const exportActivityLogs = createAsyncThunk(
  "reports/exportActivityLogs",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchActivityBlob("activity-logs", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Activity Logs as ${format}`,
        ),
      );
    }
  },
);

/* ----- Exception Report ----- */
export const fetchExceptionReport = createAsyncThunk(
  "reports/fetchExceptionReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACTIVITY_BASE}/exception-report`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Exception Report"));
    }
  },
);

export const exportExceptionReport = createAsyncThunk(
  "reports/exportExceptionReport",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchActivityBlob("exception-report", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Exception Report as ${format}`,
        ),
      );
    }
  },
);

/* ----- Portal Activities ----- */
export const fetchPortalActivities = createAsyncThunk(
  "reports/fetchPortalActivities",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${ACTIVITY_BASE}/portal-activities`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Portal Activities"),
      );
    }
  },
);

export const exportPortalActivities = createAsyncThunk(
  "reports/exportPortalActivities",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchActivityBlob("portal-activities", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Portal Activities as ${format}`,
        ),
      );
    }
  },
);

/* ----- Customer Reviews ----- */
export const fetchCustomerReviews = createAsyncThunk(
  "reports/fetchCustomerReviews",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACTIVITY_BASE}/customer-reviews`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch Customer Reviews"));
    }
  },
);

export const exportCustomerReviews = createAsyncThunk(
  "reports/exportCustomerReviews",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchActivityBlob("customer-reviews", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Customer Reviews as ${format}`,
        ),
      );
    }
  },
);

/* ----- API Usage ----- */
export const fetchApiUsage = createAsyncThunk(
  "reports/fetchApiUsage",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(`${ACTIVITY_BASE}/api-usage`, params);
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to fetch API Usage"));
    }
  },
);

export const exportApiUsage = createAsyncThunk(
  "reports/exportApiUsage",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchActivityBlob("api-usage", params, format);
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(err, `Failed to export API Usage as ${format}`),
      );
    }
  },
);

/* =====================================================================
   AUTOMATION REPORTS
   ===================================================================== */

const AUTOMATION_BASE = "/admin/accounts/reports";

const fetchAutomationBlob = (slug, params = {}, format = "csv") => {
  const fmt = format === "excel" ? "xlsx" : format;
  const exportPath =
    fmt === "pdf"
      ? "/export/pdf"
      : fmt === "xlsx"
        ? "/export/excel"
        : "/export";
  return fetchReportBlob(
    `${AUTOMATION_BASE}/${slug}${exportPath}`,
    params,
    `${slug}.${fmt}`,
  );
};

export const fetchAutomationFormOptions = createAsyncThunk(
  "reports/fetchAutomationFormOptions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(
        `${AUTOMATION_BASE}/automation/form-options`,
      );
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to load Automation report options"),
      );
    }
  },
);

/* ----- Scheduled Date Based Workflow Rules ----- */
export const fetchScheduledDateWorkflowRules = createAsyncThunk(
  "reports/fetchScheduledDateWorkflowRules",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${AUTOMATION_BASE}/scheduled-date-workflow-rules`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Scheduled Date Workflow Rules"),
      );
    }
  },
);

export const exportScheduledDateWorkflowRules = createAsyncThunk(
  "reports/exportScheduledDateWorkflowRules",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchAutomationBlob(
        "scheduled-date-workflow-rules",
        params,
        format,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Scheduled Date Workflow Rules as ${format}`,
        ),
      );
    }
  },
);

/* ----- Scheduled Time Based Workflow Actions ----- */
export const fetchScheduledTimeWorkflowActions = createAsyncThunk(
  "reports/fetchScheduledTimeWorkflowActions",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${AUTOMATION_BASE}/scheduled-time-workflow-actions`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Scheduled Time Workflow Actions"),
      );
    }
  },
);

export const exportScheduledTimeWorkflowActions = createAsyncThunk(
  "reports/exportScheduledTimeWorkflowActions",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchAutomationBlob(
        "scheduled-time-workflow-actions",
        params,
        format,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Scheduled Time Workflow Actions as ${format}`,
        ),
      );
    }
  },
);

/* ----- Workflow Execution Logs ----- */
export const fetchWorkflowExecutionLogs = createAsyncThunk(
  "reports/fetchWorkflowExecutionLogs",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await fetchReportJson(
        `${AUTOMATION_BASE}/workflow-execution-logs`,
        params,
      );
    } catch (err) {
      return rejectWithValue(
        apiError(err, "Failed to fetch Workflow Execution Logs"),
      );
    }
  },
);

export const exportWorkflowExecutionLogs = createAsyncThunk(
  "reports/exportWorkflowExecutionLogs",
  async ({ params = {}, format = "csv" } = {}, { rejectWithValue }) => {
    try {
      return await fetchAutomationBlob(
        "workflow-execution-logs",
        params,
        format,
      );
    } catch (err) {
      return rejectWithValue(
        await extractBlobError(
          err,
          `Failed to export Workflow Execution Logs as ${format}`,
        ),
      );
    }
  },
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
  accountTransactionsData: null,
  accountTypeTransactionsData: null,
  dayBookData: null,
  journalReportData: null,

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
  quoteDetailsData: null,
  quoteItemDetailsData: null,
  customerBalanceSummaryData: null,
  receivableSummaryData: null,
  receivableDetailsData: null,
  receivablesOptions: null,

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

  // Recurring Invoice Details
  recurringInvoiceOptions: null,
  recurringInvoiceData: null,

  // Payables reports
  payablesOptions: null,
  vendorBalanceSummaryData: null,
  apAgingSummaryData: null,
  apAgingDetailsData: null,
  billDetailsData: null,
  vendorCreditDetailsData: null,
  paymentsMadeData: null,
  payablesRefundHistoryData: null,
  purchaseOrderDetailsData: null,
  purchaseOrdersByVendorData: null,
  purchaseOrderByItemData: null,
  payableSummaryData: null,
  payableDetailsData: null,

  // Taxes reports
  taxesOptions: null,
  tdsSummaryData: null,
  tdsReceivableSummaryData: null,
  tcsPayableSummaryData: null,

  // Purchases & Expenses reports
  purchasesOptions: null,
  purchasesByVendorData: null,
  purchasesByItemData: null,
  expenseDetailsData: null,
  expensesByCategoryData: null,
  expensesByCustomerData: null,
  expensesByProjectData: null,
  expensesByEmployeeData: null,
  billableExpenseDetailsData: null,

  // Banking reports
  bankingOptions: null,
  reconciliationStatusData: null,

  // Projects & Timesheet
  projectsOptions: null,
  projectDetailsData: null,
  projectsCostSummaryData: null,
  projectsRevenueSummaryData: null,
  projectsPerformanceSummaryData: null,
  timesheetDetailsData: null,
  timesheetProfitabilitySummaryData: null,
  projectSummaryData: null,

  // Budgets
  budgetsOptions: null,
  budgetVsActualsData: null,

  // Currency
  currencyOptions: null,
  realizedGainOrLossData: null,
  unrealizedGainOrLossData: null,

  // Activity
  activityOptions: null,
  systemMailsData: null,
  activityLogsData: null,
  exceptionReportData: null,
  portalActivitiesData: null,
  customerReviewsData: null,
  apiUsageData: null,

  // Automation
  automationOptions: null,
  scheduledDateWorkflowRulesData: null,
  scheduledTimeWorkflowActionsData: null,
  workflowExecutionLogsData: null,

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
      s.recurringInvoiceData = null;
      s.vendorBalanceSummaryData = null;
      s.apAgingSummaryData = null;
      s.apAgingDetailsData = null;
      s.billDetailsData = null;
      s.vendorCreditDetailsData = null;
      s.paymentsMadeData = null;
      s.tdsSummaryData = null;
      s.tdsReceivableSummaryData = null;
      s.tcsPayableSummaryData = null;
      s.purchasesByVendorData = null;
      s.purchasesByItemData = null;
      s.expenseDetailsData = null;
      s.expensesByCategoryData = null;
      s.reconciliationStatusData = null;
      s.quoteDetailsData = null;
      s.quoteItemDetailsData = null;
      s.customerBalanceSummaryData = null;
      s.receivableSummaryData = null;
      s.receivableDetailsData = null;
      s.payablesRefundHistoryData = null;
      s.purchaseOrderDetailsData = null;
      s.purchaseOrdersByVendorData = null;
      s.purchaseOrderByItemData = null;
      s.payableSummaryData = null;
      s.payableDetailsData = null;
      s.expensesByCustomerData = null;
      s.expensesByProjectData = null;
      s.expensesByEmployeeData = null;
      s.billableExpenseDetailsData = null;
      s.projectDetailsData = null;
      s.projectsCostSummaryData = null;
      s.projectsRevenueSummaryData = null;
      s.projectsPerformanceSummaryData = null;
      s.budgetVsActualsData = null;
      s.realizedGainOrLossData = null;
      s.unrealizedGainOrLossData = null;
      s.timesheetDetailsData = null;
      s.timesheetProfitabilitySummaryData = null;
      s.projectSummaryData = null;
      s.systemMailsData = null;
      s.activityLogsData = null;
      s.exceptionReportData = null;
      s.portalActivitiesData = null;
      s.customerReviewsData = null;
      s.apiUsageData = null;
      s.scheduledDateWorkflowRulesData = null;
      s.scheduledTimeWorkflowActionsData = null;
      s.workflowExecutionLogsData = null;
      s.accountTransactionsData = null;
      s.accountTypeTransactionsData = null;
      s.dayBookData = null;
      s.journalReportData = null;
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
    addOptionsCases(
      fetchHorizontalBalanceSheetFormOptions,
      "horizontalBalanceSheetOptions",
    );
    addOptionsCases(
      fetchBalanceSheetSchedule3FormOptions,
      "balanceSheetSchedule3Options",
    );
    addOptionsCases(
      fetchCashFlowForecastFormOptions,
      "cashFlowForecastOptions",
    );
    addOptionsCases(fetchHorizontalPnlFormOptions, "horizontalPnlOptions");
    addOptionsCases(fetchBizPerfFormOptions, "bizPerfOptions");
    addOptionsCases(fetchMovementEquityFormOptions, "movementEquityOptions");
    addOptionsCases(fetchSalesFormOptions, "salesOptions");
    addOptionsCases(fetchRetentionFormOptions, "retentionOptions");
    addOptionsCases(
      fetchPaymentsReceivedFormOptions,
      "paymentsReceivedOptions",
    );
    addOptionsCases(
      fetchRecurringInvoiceFormOptions,
      "recurringInvoiceOptions",
    );
    addOptionsCases(fetchPayablesFormOptions, "payablesOptions");
    addOptionsCases(fetchTaxesFormOptions, "taxesOptions");
    addOptionsCases(fetchPurchasesFormOptions, "purchasesOptions");
    addOptionsCases(fetchBankingFormOptions, "bankingOptions");
    addOptionsCases(fetchReceivablesFormOptions, "receivablesOptions");
    addOptionsCases(fetchProjectsFormOptions, "projectsOptions");
    addOptionsCases(fetchBudgetsFormOptions, "budgetsOptions");
    addOptionsCases(fetchCurrencyFormOptions, "currencyOptions");
    addOptionsCases(fetchActivityFormOptions, "activityOptions");
    addOptionsCases(fetchAutomationFormOptions, "automationOptions");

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
    addFetchCases(fetchRecurringInvoiceDetails, "recurringInvoiceData");
    addFetchCases(fetchVendorBalanceSummary, "vendorBalanceSummaryData");
    addFetchCases(fetchApAgingSummary, "apAgingSummaryData");
    addFetchCases(fetchApAgingDetails, "apAgingDetailsData");
    addFetchCases(fetchBillDetails, "billDetailsData");
    addFetchCases(fetchVendorCreditDetails, "vendorCreditDetailsData");
    addFetchCases(fetchPaymentsMade, "paymentsMadeData");
    addFetchCases(fetchTdsSummary, "tdsSummaryData");
    addFetchCases(fetchTdsReceivableSummary, "tdsReceivableSummaryData");
    addFetchCases(fetchTcsPayableSummary, "tcsPayableSummaryData");
    addFetchCases(fetchPurchasesByVendor, "purchasesByVendorData");
    addFetchCases(fetchPurchasesByItem, "purchasesByItemData");
    addFetchCases(fetchExpenseDetails, "expenseDetailsData");
    addFetchCases(fetchExpensesByCategory, "expensesByCategoryData");
    addFetchCases(fetchReconciliationStatus, "reconciliationStatusData");
    addFetchCases(fetchQuoteDetails, "quoteDetailsData");
    addFetchCases(fetchQuoteItemDetails, "quoteItemDetailsData");
    addFetchCases(fetchCustomerBalanceSummary, "customerBalanceSummaryData");
    addFetchCases(fetchReceivableSummary, "receivableSummaryData");
    addFetchCases(fetchReceivableDetails, "receivableDetailsData");
    addFetchCases(fetchPayablesRefundHistory, "payablesRefundHistoryData");
    addFetchCases(fetchPurchaseOrderDetails, "purchaseOrderDetailsData");
    addFetchCases(fetchPurchaseOrdersByVendor, "purchaseOrdersByVendorData");
    addFetchCases(fetchPurchaseOrderByItem, "purchaseOrderByItemData");
    addFetchCases(fetchPayableSummary, "payableSummaryData");
    addFetchCases(fetchPayableDetails, "payableDetailsData");
    addFetchCases(fetchExpensesByCustomer, "expensesByCustomerData");
    addFetchCases(fetchExpensesByProject, "expensesByProjectData");
    addFetchCases(fetchExpensesByEmployee, "expensesByEmployeeData");
    addFetchCases(fetchBillableExpenseDetails, "billableExpenseDetailsData");
    addFetchCases(fetchProjectDetails, "projectDetailsData");
    addFetchCases(fetchProjectsCostSummary, "projectsCostSummaryData");
    addFetchCases(fetchProjectsRevenueSummary, "projectsRevenueSummaryData");
    addFetchCases(
      fetchProjectsPerformanceSummary,
      "projectsPerformanceSummaryData",
    );
    addFetchCases(fetchBudgetVsActuals, "budgetVsActualsData");
    addFetchCases(fetchRealizedGainOrLoss, "realizedGainOrLossData");
    addFetchCases(fetchUnrealizedGainOrLoss, "unrealizedGainOrLossData");
    addFetchCases(fetchTimesheetDetails, "timesheetDetailsData");
    addFetchCases(
      fetchTimesheetProfitabilitySummary,
      "timesheetProfitabilitySummaryData",
    );
    addFetchCases(fetchProjectSummary, "projectSummaryData");
    addFetchCases(fetchSystemMails, "systemMailsData");
    addFetchCases(fetchActivityLogs, "activityLogsData");
    addFetchCases(fetchExceptionReport, "exceptionReportData");
    addFetchCases(fetchPortalActivities, "portalActivitiesData");
    addFetchCases(fetchCustomerReviews, "customerReviewsData");
    addFetchCases(fetchApiUsage, "apiUsageData");
    addFetchCases(
      fetchScheduledDateWorkflowRules,
      "scheduledDateWorkflowRulesData",
    );
    addFetchCases(
      fetchScheduledTimeWorkflowActions,
      "scheduledTimeWorkflowActionsData",
    );
    addFetchCases(fetchWorkflowExecutionLogs, "workflowExecutionLogsData");
    addFetchCases(fetchAccountTransactions, "accountTransactionsData");
    addFetchCases(fetchAccountTypeTransactions, "accountTypeTransactionsData");
    addFetchCases(fetchDayBook, "dayBookData");
    addFetchCases(fetchJournalReport, "journalReportData");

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
    addExportCases(exportRecurringInvoiceDetails);
    addExportCases(exportVendorBalanceSummary);
    addExportCases(exportApAgingSummary);
    addExportCases(exportApAgingDetails);
    addExportCases(exportBillDetails);
    addExportCases(exportVendorCreditDetails);
    addExportCases(exportPaymentsMade);
    addExportCases(exportTdsSummary);
    addExportCases(exportTdsReceivableSummary);
    addExportCases(exportTcsPayableSummary);
    addExportCases(exportPurchasesByVendor);
    addExportCases(exportPurchasesByItem);
    addExportCases(exportExpenseDetails);
    addExportCases(exportExpensesByCategory);
    addExportCases(exportReconciliationStatus);
    addExportCases(exportQuoteDetails);
    addExportCases(exportQuoteItemDetails);
    addExportCases(exportCustomerBalanceSummary);
    addExportCases(exportReceivableSummary);
    addExportCases(exportReceivableDetails);
    addExportCases(exportPayablesRefundHistory);
    addExportCases(exportPurchaseOrderDetails);
    addExportCases(exportPurchaseOrdersByVendor);
    addExportCases(exportPurchaseOrderByItem);
    addExportCases(exportPayableSummary);
    addExportCases(exportPayableDetails);
    addExportCases(exportExpensesByCustomer);
    addExportCases(exportExpensesByProject);
    addExportCases(exportExpensesByEmployee);
    addExportCases(exportBillableExpenseDetails);
    addExportCases(exportProjectDetails);
    addExportCases(exportProjectsCostSummary);
    addExportCases(exportProjectsRevenueSummary);
    addExportCases(exportProjectsPerformanceSummary);
    addExportCases(exportBudgetVsActuals);
    addExportCases(exportRealizedGainOrLoss);
    addExportCases(exportUnrealizedGainOrLoss);
    addExportCases(exportTimesheetDetails);
    addExportCases(exportTimesheetProfitabilitySummary);
    addExportCases(exportProjectSummary);
    addExportCases(exportSystemMails);
    addExportCases(exportActivityLogs);
    addExportCases(exportExceptionReport);
    addExportCases(exportPortalActivities);
    addExportCases(exportCustomerReviews);
    addExportCases(exportApiUsage);
    addExportCases(exportScheduledDateWorkflowRules);
    addExportCases(exportScheduledTimeWorkflowActions);
    addExportCases(exportWorkflowExecutionLogs);
    addExportCases(exportAccountTransactions);
    addExportCases(exportAccountTypeTransactions);
    addExportCases(exportDayBook);
    addExportCases(exportJournalReport);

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
          s.renewalFailuresData.groups = s.renewalFailuresData.groups.map(
            (g) => ({
              ...g,
              rows: Array.isArray(g.rows) ? g.rows.map(patchRow) : g.rows,
            }),
          );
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
