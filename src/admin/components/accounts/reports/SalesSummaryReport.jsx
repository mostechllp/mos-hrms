import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const fmtCount = (val) =>
  val === null || val === undefined ? "0" : Number(val).toLocaleString("en-IN");

const fmtAmt = (val) => {
  if (val === null || val === undefined) return "0.00";
  return fmtNum(val) || "0.00";
};

const SalesSummaryReport = () => {
  const { salesSummaryData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={salesSummaryData}
      emptyMessage="No sales summary data found for the selected period."
    >
      {(data) => {
        const { rows = [], summary } = data;
        return (
          <div className="max-w-full mx-auto overflow-x-auto">
            <PeriodLine data={data} />
            <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase tracking-wider">
                  <th className="px-3 py-2.5 text-left font-semibold">
                    Period
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Invoice Count
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Invoice Sales
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Invoice Sales With Tax
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Credit Note Count
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Credit Note Sales
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Credit Note Sales With Tax
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Total Sales
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Total Sales With Tax
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {rows.map((row, idx) => (
                  <tr
                    key={row.period_key ?? idx}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
                  >
                    <td className="px-3 py-2.5 font-medium text-gray-900 dark:text-gray-100">
                      {row.period_label || row.period_key}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-700 dark:text-gray-200">
                      {fmtCount(row.invoice_count)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-900 dark:text-gray-100">
                      {fmtAmt(row.invoice_sales)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-900 dark:text-gray-100">
                      {fmtAmt(row.invoice_sales_with_tax)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-700 dark:text-gray-200">
                      {fmtCount(row.credit_note_count)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-900 dark:text-gray-100">
                      {fmtAmt(row.credit_note_sales)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-900 dark:text-gray-100">
                      {fmtAmt(row.credit_note_sales_with_tax)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-medium text-gray-900 dark:text-gray-100">
                      {fmtAmt(row.total_sales)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-medium text-gray-900 dark:text-gray-100">
                      {fmtAmt(row.total_sales_with_tax)}
                    </td>
                  </tr>
                ))}
              </tbody>
              {summary && (
                <tfoot>
                  <tr className="bg-gray-50/80 dark:bg-gray-700/40 border-t-2 border-gray-300 dark:border-gray-600 font-semibold text-gray-900 dark:text-gray-100">
                    <td className="px-3 py-2.5">Total</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtCount(summary.invoice_count)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtAmt(summary.invoice_sales)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtAmt(summary.invoice_sales_with_tax)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtCount(summary.credit_note_count)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtAmt(summary.credit_note_sales)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtAmt(summary.credit_note_sales_with_tax)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtAmt(summary.total_sales)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtAmt(summary.total_sales_with_tax)}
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

export default SalesSummaryReport;
