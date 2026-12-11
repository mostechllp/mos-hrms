import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const CustomerReviewsReport = () => {
  const { customerReviewsData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={customerReviewsData}
      emptyMessage="No customer reviews found for the selected period."
    >
      {(data) => {
        const { columns = [], rows = [], summary, summaryStats = [] } = data;
        const visibleColumns = columns.length
          ? columns
          : [
              { key: "customer_name", label: "Customer" },
              { key: "five_stars", label: "5 Stars", align: "right", format: "number" },
              { key: "four_stars", label: "4 Stars", align: "right", format: "number" },
              {
                key: "less_than_four",
                label: "Less than 4 Stars",
                align: "right",
                format: "number",
              },
              {
                key: "avg_rating",
                label: "Average Rating",
                align: "right",
                format: "number",
              },
              {
                key: "total_rating",
                label: "Total Rating",
                align: "right",
                format: "number",
              },
            ];
        const cell = (col, v) => {
          if (v === null || v === undefined || v === "") return "-";
          if (col.format === "number") return fmtNum(v);
          return v;
        };
        return (
          <div className="max-w-6xl mx-auto overflow-x-auto">
            <PeriodLine data={data} />
            {summaryStats.length > 0 && (
              <div className="mb-6 grid grid-cols-3 gap-3">
                {summaryStats.map((s, i) => (
                  <div
                    key={i}
                    className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800/60 text-center"
                  >
                    <p className="text-[11px] text-gray-500 uppercase">
                      {s.label}
                    </p>
                    <p className="text-lg font-semibold mt-1">{s.value}</p>
                  </div>
                ))}
              </div>
            )}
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
                    key={row.customer_id ?? row.id ?? i}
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
                      {fmtNum(summary.total_five_stars ?? summary.five_stars ?? 0)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtNum(summary.total_four_stars ?? summary.four_stars ?? 0)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtNum(
                        summary.total_less_than_four ?? summary.less_than_four ?? 0
                      )}
                    </td>
                    <td className="px-3 py-2.5" />
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtNum(summary.total_rating ?? 0)}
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

export default CustomerReviewsReport;