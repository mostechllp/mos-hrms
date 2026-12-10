import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const fmtAmt = (v) =>
  v === null || v === undefined ? "0.00" : fmtNum(v) || "0.00";

const VendorCreditDetailsReport = () => {
  const { vendorCreditDetailsData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={vendorCreditDetailsData}
      emptyMessage="No vendor credits found for the selected period."
    >
      {(data) => {
        const {
          currency_symbol = "₹",
          columns = [],
          rows = [],
          summary,
        } = data;

        const visibleColumns = columns.length
          ? columns
          : [
              { key: "credit_note_number", label: "Credit #" },
              { key: "vendor_name", label: "Vendor" },
              { key: "applied_bill_number", label: "Applied Bill" },
              {
                key: "amount",
                label: "Amount",
                align: "right",
                format: "currency",
              },
              {
                key: "credits_used",
                label: "Credits Used",
                align: "right",
                format: "currency",
              },
              {
                key: "balance",
                label: "Balance",
                align: "right",
                format: "currency",
              },
              { key: "status", label: "Status" },
            ];

        const cell = (col, v) => {
          if (v === null || v === undefined || v === "") return "-";
          if (col.format === "currency")
            return `${currency_symbol}${fmtAmt(v)}`;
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
                    key={
                      row.vendor_credit_id ??
                      row.credit_note_id ??
                      row.id ??
                      i
                    }
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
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
                  <tr className="bg-gray-50/80 dark:bg-gray-700/40 border-t-2 border-gray-300 dark:border-gray-600 font-semibold text-gray-900 dark:text-gray-100">
                    <td
                      className="px-3 py-2.5"
                      colSpan={Math.max(1, visibleColumns.length - 3)}
                    >
                      Total
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(
                        summary.total_amount ?? summary.amount ?? 0
                      )}`}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(
                        summary.total_credits_used ?? summary.credits_used ?? 0
                      )}`}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(
                        summary.total_balance ?? summary.balance ?? 0
                      )}`}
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

export default VendorCreditDetailsReport;