import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const fmtAmt = (v) =>
  v === null || v === undefined ? "0.00" : fmtNum(v) || "0.00";

const TimesheetProfitabilitySummaryReport = () => {
  const { timesheetProfitabilitySummaryData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={timesheetProfitabilitySummaryData}
      emptyMessage="No timesheet profitability data found for the selected period."
    >
      {(data) => {
        const { currency_symbol = "₹", columns = [], rows = [], summary } = data;

        const visibleColumns = columns.length
          ? columns
          : [
              { key: "project", label: "Project" },
              { key: "logged_hours", label: "Logged Hours", align: "right", format: "number" },
              { key: "billing_amount", label: "Billing Amount", align: "right", format: "currency" },
              { key: "total_cost", label: "Total Cost", align: "right", format: "currency" },
              { key: "profit", label: "Profit", align: "right", format: "currency" },
            ];

        const cell = (col, v) => {
          if (v === null || v === undefined || v === "") return "-";
          if (col.format === "currency") return `${currency_symbol}${fmtAmt(v)}`;
          if (col.format === "number") return fmtNum(v);
          return v;
        };

        return (
          <div className="max-w-6xl mx-auto overflow-x-auto">
            <PeriodLine data={data} />
            <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase">
                  {visibleColumns.map((c) => (
                    <th
                      key={c.key}
                      className={`px-3 py-2.5 font-semibold ${
                        c.align === "right" ? "text-right" : "text-left"
                      }`}
                    >
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {rows.map((row, i) => (
                  <tr
                    key={row.project_id ?? row.id ?? i}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/40"
                  >
                    {visibleColumns.map((c) => (
                      <td
                        key={c.key}
                        className={`px-3 py-2.5 text-gray-700 dark:text-gray-200 ${
                          c.align === "right" ? "text-right tabular-nums" : ""
                        }`}
                      >
                        {cell(c, row[c.key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              {summary && (
                <tfoot>
                  <tr className="bg-gray-50/80 dark:bg-gray-700/40 border-t-2 border-gray-300 dark:border-gray-600 font-semibold">
                    <td className="px-3 py-2.5">Total</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtNum(summary.total_logged_hours ?? summary.logged_hours ?? 0)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(summary.total_billing_amount ?? summary.billing_amount ?? 0)}`}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(summary.total_cost ?? summary.total_cost ?? 0)}`}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(summary.total_profit ?? summary.profit ?? 0)}`}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
            <ReportFooter data={data} />
          </div>
        );
      }}
    </ReportShell>
  );
};

export default TimesheetProfitabilitySummaryReport;