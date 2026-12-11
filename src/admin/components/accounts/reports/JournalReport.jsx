import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const fmtAmt = (v) =>
  v === null || v === undefined ? "0.00" : fmtNum(v) || "0.00";

const JournalReport = () => {
  const { journalReportData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={journalReportData}
      emptyMessage="No journal entries found for the selected period."
    >
      {(data) => {
        const { currency_symbol = "₹", columns = [], rows = [], groups = [], summary } = data;
        const visibleColumns = columns.length
          ? columns
          : [
              { key: "account", label: "Account" },
              { key: "description", label: "Description" },
              { key: "debit", label: "Debit", align: "right", format: "currency" },
              { key: "credit", label: "Credit", align: "right", format: "currency" },
            ];
        const cell = (c, v) => {
          if (v === null || v === undefined || v === "") return "-";
          if (c.format === "currency") return `${currency_symbol}${fmtAmt(v)}`;
          if (c.format === "number") return fmtNum(v);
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
                {groups.length > 0
                  ? groups.map((g, gi) => (
                      <React.Fragment key={gi}>
                        <tr className="bg-gray-50 dark:bg-gray-800">
                          <td
                            colSpan={visibleColumns.length}
                            className="px-3 py-2.5 font-semibold text-gray-900 dark:text-gray-100"
                          >
                            {g.label ?? g.transaction_number ?? g.name}
                          </td>
                        </tr>
                        {(g.rows || []).map((row, i) => (
                          <tr
                            key={row.id ?? i}
                            className="hover:bg-gray-50 dark:hover:bg-gray-700/40"
                          >
                            {visibleColumns.map((c) => (
                              <td
                                key={c.key}
                                className={`px-3 py-2.5 text-gray-700 dark:text-gray-200 ${
                                  c.align === "right"
                                    ? "text-right tabular-nums"
                                    : ""
                                }`}
                              >
                                {cell(c, row[c.key])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </React.Fragment>
                    ))
                  : rows.map((row, i) => (
                      <tr
                        key={row.id ?? i}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/40"
                      >
                        {visibleColumns.map((c) => (
                          <td
                            key={c.key}
                            className={`px-3 py-2.5 text-gray-700 dark:text-gray-200 ${
                              c.align === "right"
                                ? "text-right tabular-nums"
                                : ""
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
                    <td className="px-3 py-2.5" colSpan={visibleColumns.length - 2}>
                      Total
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(summary.total_debit ?? 0)}`}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(summary.total_credit ?? 0)}`}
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

export default JournalReport;