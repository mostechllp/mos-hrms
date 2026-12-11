import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const fmtAmt = (v) =>
  v === null || v === undefined ? "0.00" : fmtNum(v) || "0.00";

const TdsReceivableSummaryReport = () => {
  const { tdsReceivableSummaryData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={tdsReceivableSummaryData}
      emptyMessage="No TDS receivable data found for the selected period."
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
              { key: "customer_name", label: "Customer" },
              { key: "pan", label: "PAN" },
              { key: "invoice_number", label: "Invoice #" },
              { key: "invoice_date", label: "Invoice Date" },
              { key: "tds_section", label: "Section" },
              {
                key: "taxable_amount",
                label: "Taxable Amount",
                align: "right",
                format: "currency",
              },
              {
                key: "tds_amount",
                label: "TDS Amount",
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
                      row.invoice_id ??
                      row.customer_id ??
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
                      colSpan={Math.max(1, visibleColumns.length - 2)}
                    >
                      Total
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(
                        summary.total_taxable_amount ??
                          summary.taxable_amount ??
                          0
                      )}`}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {`${currency_symbol}${fmtAmt(
                        summary.total_tds_amount ?? summary.tds_amount ?? 0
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

export default TdsReceivableSummaryReport;