import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const MovementOfEquityReport = () => {
  const { movementEquityData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell loading={loading} error={error} data={movementEquityData}>
      {(data) => {
        const { currency_symbol = "₹", rows = [] } = data;

        // Prefer rows; fall back to flatRows if rows is empty
        const flatRows = rows.length ? rows : data.flatRows || [];

        return (
          <div className="max-w-6xl mx-auto overflow-x-auto">
            <PeriodLine data={data} />

            <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase">
                  <th className="px-3 py-2.5 text-left font-semibold">
                    Particulars
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {flatRows.map((row, idx) => {
                  const isHeading = !!row.isHeading;
                  const isTotal = !!row.isTotal;
                  const isGrandTotal = !!row.isGrandTotal;
                  const isLink = !!row.isLink;
                  const indentClass =
                    row.indent === 3
                      ? "pl-14"
                      : row.indent === 2
                        ? "pl-10"
                        : row.indent === 1
                          ? "pl-6"
                          : "pl-3";

                  if (isHeading) {
                    return (
                      <tr
                        key={idx}
                        className="bg-gray-50 dark:bg-gray-800 font-semibold"
                      >
                        <td
                          colSpan={2}
                          className="px-3 py-2.5 text-gray-900 dark:text-gray-100"
                        >
                          {row.label}
                        </td>
                      </tr>
                    );
                  }

                  const rowBg = isGrandTotal
                    ? "bg-gray-50/70 dark:bg-gray-700/30 font-semibold"
                    : isTotal
                      ? "bg-green-50/40 dark:bg-green-900/10 font-bold border-y border-green-100 dark:border-green-900/30"
                      : "hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors";

                  const textClass = isLink
                    ? "text-blue-600 dark:text-blue-400"
                    : isTotal || isGrandTotal
                      ? "text-gray-900 dark:text-gray-100"
                      : "text-gray-700 dark:text-gray-200";

                  return (
                    <tr key={idx} className={rowBg}>
                      <td className={`${indentClass} pr-3 py-2.5 ${textClass}`}>
                        {row.label}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right tabular-nums ${
                          isLink
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-gray-900 dark:text-gray-100"
                        }`}
                      >
                        {row.amount !== null && row.amount !== undefined
                          ? `${currency_symbol}${fmtNum(row.amount)}`
                          : ""}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <ReportFooter data={data} />
          </div>
        );
      }}
    </ReportShell>
  );
};

export default MovementOfEquityReport;