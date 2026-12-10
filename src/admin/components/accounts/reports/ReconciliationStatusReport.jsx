import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const fmtAmt = (v) =>
  v === null || v === undefined ? "0.00" : fmtNum(v) || "0.00";

const ReconciliationStatusReport = () => {
  const { reconciliationStatusData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={reconciliationStatusData}
      emptyMessage="No reconciliation data found for the selected period."
    >
      {(data) => {
        const { currency_symbol = "₹", columns = [], rows = [], summary } = data;

        const visibleColumns = columns.length
          ? columns
          : [
              { key: "account_name", label: "Bank Account" },
              { key: "account_number", label: "Account #" },
              { key: "statement_date", label: "Statement Date" },
              { key: "statement_balance", label: "Statement Balance", align: "right", format: "currency" },
              { key: "book_balance", label: "Book Balance", align: "right", format: "currency" },
              { key: "difference", label: "Difference", align: "right", format: "currency" },
              { key: "status", label: "Status" },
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
                    key={row.account_id ?? row.id ?? i}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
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
                  <tr className="bg-gray-50/80 dark:bg-gray-700/40 border-t-2 border-gray-300 dark:border-gray-600 font-semibold text-gray-900 dark:text-gray-100">
                    <td
                      className="px-3 py-2.5"
                      colSpan={Math.max(1, visibleColumns.length - 3)}
                    >
                      Total
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(
                        summary.total_statement_balance ??
                          summary.statement_balance ??
                          0
                      )}`}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(
                        summary.total_book_balance ?? summary.book_balance ?? 0
                      )}`}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(
                        summary.total_difference ?? summary.difference ?? 0
                      )}`}
                    </td>
                    <td className="px-3 py-2.5" />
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

export default ReconciliationStatusReport;