import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const fmtCount = (v) =>
  v === null || v === undefined ? "0" : Number(v).toLocaleString("en-IN");

const fmtAmt = (v) =>
  v === null || v === undefined ? "0.00" : fmtNum(v) || "0.00";

const RecurringInvoiceDetailsReport = () => {
  const { recurringInvoiceData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={recurringInvoiceData}
      emptyMessage="No recurring invoices found for the selected period."
    >
      {(data) => {
        const {
          currency_symbol = "₹",
          columns = [],
          rows = [],
          summary,
        } = data;

        // Derive visible columns; fall back to a sane default if API omits them
        const visibleColumns =
          Array.isArray(columns) && columns.length
            ? columns
            : [
                { key: "customer", label: "Customer" },
                { key: "frequency", label: "Frequency" },
                { key: "next_invoice_date", label: "Next Invoice Date" },
                { key: "status", label: "Status" },
                { key: "amount", label: "Amount", align: "right", format: "currency" },
              ];

        const formatCell = (col, value) => {
          if (value === null || value === undefined || value === "") return "-";
          if (col.format === "currency") {
            return `${currency_symbol}${fmtAmt(value)}`;
          }
          if (col.format === "number") return fmtNum(value);
          if (col.format === "count") return fmtCount(value);
          return value;
        };

        const alignment = (col) =>
          col.align === "right" ? "text-right tabular-nums" : "text-left";

        return (
          <div className="max-w-6xl mx-auto overflow-x-auto">
            <PeriodLine data={data} />

            <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase tracking-wider">
                  {visibleColumns.map((col) => (
                    <th
                      key={col.key}
                      className={`px-3 py-2.5 font-semibold ${
                        col.align === "right" ? "text-right" : "text-left"
                      }`}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {rows.map((row, idx) => (
                  <tr
                    key={row.id ?? idx}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
                  >
                    {visibleColumns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-3 py-2.5 text-gray-700 dark:text-gray-200 ${alignment(
                          col
                        )}`}
                      >
                        {formatCell(col, row[col.key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>

              {summary && (
                <tfoot>
                  <tr className="bg-gray-50/80 dark:bg-gray-700/40 border-t-2 border-gray-300 dark:border-gray-600 font-semibold text-gray-900 dark:text-gray-100">
                    <td
                      className="px-3 py-2.5"
                      colSpan={Math.max(1, visibleColumns.length - 1)}
                    >
                      Total
                    </td>
                    {visibleColumns.slice(-1).map((col) => (
                      <td
                        key={col.key}
                        className="px-3 py-2.5 text-right tabular-nums"
                      >
                        {col.format === "currency"
                          ? `${currency_symbol}${fmtAmt(
                              summary.total_amount ??
                                summary.amount ??
                                summary.total
                            )}`
                          : fmtCount(
                              summary.total_count ??
                                summary.count ??
                                rows.length
                            )}
                      </td>
                    ))}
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

export default RecurringInvoiceDetailsReport;