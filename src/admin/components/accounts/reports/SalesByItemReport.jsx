import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const fmtQty = (val) =>
  val === null || val === undefined
    ? "0"
    : Number(val).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const fmtAmt = (val) => {
  if (val === null || val === undefined) return "0.00";
  return fmtNum(val) || "0.00";
};

const SalesByItemReport = () => {
  const { salesByItemData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={salesByItemData}
      emptyMessage="No item sales found for the selected period."
    >
      {(data) => {
        const { rows = [], summary } = data;
        return (
          <div className="max-w-6xl mx-auto overflow-x-auto">
            <PeriodLine data={data} />
            <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase tracking-wider">
                  <th className="px-3 py-2.5 text-left font-semibold">
                    Item Name
                  </th>
                  <th className="px-3 py-2.5 text-left font-semibold">
                    Usage Unit
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Quantity Sold
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Amount With Tax
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Average Price
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {rows.map((row, idx) => (
                  <tr
                    key={row.item_id ?? idx}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
                  >
                    <td className="px-3 py-2.5 font-medium text-blue-600 dark:text-blue-400">
                      {row.item_name}
                    </td>
                    <td className="px-3 py-2.5 text-gray-600 dark:text-gray-300">
                      {row.usage_unit || "-"}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-700 dark:text-gray-200">
                      {fmtQty(row.quantity_sold)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-900 dark:text-gray-100">
                      {fmtAmt(row.amount)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-900 dark:text-gray-100">
                      {fmtAmt(row.amount_with_tax)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-700 dark:text-gray-200">
                      {fmtAmt(row.average_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
              {summary && (
                <tfoot>
                  <tr className="bg-gray-50/80 dark:bg-gray-700/40 border-t-2 border-gray-300 dark:border-gray-600 font-semibold text-gray-900 dark:text-gray-100">
                    <td className="px-3 py-2.5" colSpan={2}>
                      Total
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtQty(summary.quantity_sold ?? summary.total_quantity)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtAmt(summary.amount ?? summary.total_amount)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtAmt(
                        summary.amount_with_tax ?? summary.total_amount_with_tax
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {summary.average_price !== undefined
                        ? fmtAmt(summary.average_price)
                        : ""}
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

export default SalesByItemReport;
