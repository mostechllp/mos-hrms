import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const fmtAmt = (v) =>
  v === null || v === undefined ? "0.00" : fmtNum(v) || "0.00";

const ProjectSummaryReport = () => {
  const { projectSummaryData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={projectSummaryData}
      emptyMessage="No project summary data found for the selected period."
    >
      {(data) => {
        const { currency_symbol = "₹", columns = [], rows = [], summary } = data;

        const visibleColumns = columns.length
          ? columns
          : [
              { key: "project", label: "Project" },
              { key: "customer_name", label: "Customer Name" },
              { key: "logged_hours", label: "Logged Hours", align: "right", format: "number" },
              { key: "budgeted_hours", label: "Budgeted Hours", align: "right", format: "number" },
              { key: "logged_amount", label: "Logged Amount", align: "right", format: "currency" },
              { key: "budget_amount", label: "Budget Amount", align: "right", format: "currency" },
              { key: "billable_hours", label: "Billable Hours", align: "right", format: "number" },
              { key: "non_billable_hours", label: "Non-Billable Hours", align: "right", format: "number" },
              { key: "billable_amount", label: "Billable Amount", align: "right", format: "currency" },
              { key: "non_billable_amount", label: "Non-Billable Amount", align: "right", format: "currency" },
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
                    <td className="px-3 py-2.5" colSpan={2}>
                      Total
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtNum(summary.total_logged_hours ?? summary.logged_hours ?? 0)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtNum(summary.total_budgeted_hours ?? summary.budgeted_hours ?? 0)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(summary.total_logged_amount ?? summary.logged_amount ?? 0)}`}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(summary.total_budget_amount ?? summary.budget_amount ?? 0)}`}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtNum(summary.total_billable_hours ?? summary.billable_hours ?? 0)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtNum(summary.total_non_billable_hours ?? summary.non_billable_hours ?? 0)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(summary.total_billable_amount ?? summary.billable_amount ?? 0)}`}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(summary.total_non_billable_amount ?? summary.non_billable_amount ?? 0)}`}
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

export default ProjectSummaryReport;