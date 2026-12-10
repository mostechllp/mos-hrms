import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const BusinessPerformanceReport = () => {
  const { bizPerfData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell loading={loading} error={error} data={bizPerfData}>
      {(data) => {
        const {
          ratio_label,
          ratio_unit,
          currency_symbol = "₹",
          summaryStats = [],
          columns = [],
          rows = [],
          summary = {},
        } = data;

        const formatCell = (col, value) => {
          if (value === null || value === undefined) return "-";
          if (col.format === "currency") {
            return `${currency_symbol}${Number(value).toLocaleString("en-IN")}`;
          }
          if (col.format === "number") {
            return fmtNum(value);
          }
          return value;
        };

        return (
          <div className="max-w-6xl mx-auto overflow-x-auto">
            <PeriodLine data={data} />

            {/* Summary stats cards */}
            {summaryStats.length > 0 && (
              <div className="mb-6 grid grid-cols-2 md:grid-cols-5 gap-3">
                {summaryStats.map((card, idx) => (
                  <div
                    key={idx}
                    className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800/60"
                  >
                    <p className="text-[11px] text-gray-500 uppercase">
                      {card.label}
                    </p>
                    <p className="text-lg font-semibold mt-1">
                      {card.value}
                      {card.trend && card.trend !== "flat" && (
                        <span
                          className={`ml-2 text-xs ${
                            card.trend === "up"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {card.trend === "up" ? "▲" : "▼"}
                        </span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Data table */}
            <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase">
                  {columns.map((col) => (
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
                    key={idx}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/40"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-3 py-2.5 ${
                          col.align === "right"
                            ? "text-right tabular-nums"
                            : ""
                        }`}
                      >
                        {formatCell(col, row[col.key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Summary breakdown (numerator / denominator) */}
            {summary?.numerator !== undefined && (
              <div className="mt-4 p-3 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-600 dark:text-gray-400">
                <span className="font-semibold">{ratio_label}</span> ={" "}
                <span>
                  {currency_symbol}
                  {Number(summary.numerator).toLocaleString("en-IN")}
                </span>{" "}
                ÷{" "}
                <span>
                  {currency_symbol}
                  {Number(summary.denominator).toLocaleString("en-IN")}
                </span>{" "}
                = <span className="font-semibold">{summary.ratio}</span>
                {ratio_unit === "ratio" ? "" : "%"}
              </div>
            )}

            <ReportFooter data={data} />
          </div>
        );
      }}
    </ReportShell>
  );
};

export default BusinessPerformanceReport;