import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const DEFAULT_COLUMNS = [
  { key: "payment_number", label: "Payment Number", align: "left" },
  { key: "date", label: "Date", align: "left" },
  { key: "status", label: "Status", align: "left", format: "status" },
  { key: "reference_number", label: "Reference Number", align: "left" },
  { key: "customer_name", label: "Customer Name", align: "left" },
  { key: "payment_mode", label: "Payment Mode", align: "left" },
  { key: "deposit_to", label: "Deposit To", align: "left" },
  { key: "amount_fcy", label: "Amount (FCY)", align: "right", format: "currency" },
  { key: "unused_amount_fcy", label: "Unused Amount (FCY)", align: "right", format: "currency" },
  { key: "amount_bcy", label: "Amount (BCY)", align: "right", format: "currency" },
  { key: "unused_amount_bcy", label: "Unused Amount (BCY)", align: "right", format: "currency" },
];

const StatusBadge = ({ status }) => {
  if (!status) return <span className="text-gray-400">-</span>;
  const s = String(status).toLowerCase();
  const tone =
    s === "paid" || s === "completed" || s === "cleared"
      ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
      : s === "void" || s === "failed" || s === "refunded"
      ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
      : "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300";
  return (
    <span className={`inline-block px-2 py-0.5 text-[10.5px] font-medium rounded-full capitalize ${tone}`}>
      {status}
    </span>
  );
};

const fmtCell = (val, col) => {
  if (val === null || val === undefined || val === "") return "-";
  if (col.format === "status" || col.key === "status") {
    return <StatusBadge status={val} />;
  }
  if (col.type === "currency" || col.format === "currency" || col.align === "right") {
    const num = Number(val);
    if (!Number.isNaN(num)) {
      return fmtNum(num) || "0.00";
    }
  }
  return val;
};

const PaymentsReceivedReport = () => {
  const { paymentsReceivedData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={paymentsReceivedData}
      requireRows={false}
    >
      {(data) => {
        const rows = data.rows || [];
        const groups = data.groups || [];
        const hasData = rows.length > 0 || groups.length > 0;

        if (!hasData) {
          return (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <p className="text-sm">No payments received found for the selected period.</p>
            </div>
          );
        }

        const columns =
          Array.isArray(data.columns) && data.columns.length > 0
            ? data.columns
            : DEFAULT_COLUMNS;
        const summary = data.summary;

        const renderRows = (list) =>
          list.map((row, idx) => (
            <tr
              key={row.id ?? idx}
              className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
            >
              {columns.map((col, cIdx) => {
                const key = col.key || col.field;
                const val = row[key];
                const isRight =
                  col.align === "right" ||
                  col.type === "currency" ||
                  col.format === "currency";
                return (
                  <td
                    key={key || cIdx}
                    className={`px-3 py-2.5 ${
                      isRight
                        ? "text-right tabular-nums text-gray-900 dark:text-gray-100"
                        : cIdx === 0
                        ? "font-medium text-blue-600 dark:text-blue-400"
                        : "text-gray-700 dark:text-gray-200"
                    }`}
                  >
                    {fmtCell(val, col)}
                  </td>
                );
              })}
            </tr>
          ));

        return (
          <div className="max-w-full mx-auto overflow-x-auto">
            <PeriodLine data={data} />
            <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase tracking-wider">
                  {columns.map((col, idx) => (
                    <th
                      key={col.key || idx}
                      className={`px-3 py-2.5 font-semibold ${
                        col.align === "right" ||
                        col.type === "currency" ||
                        col.format === "currency"
                          ? "text-right"
                          : "text-left"
                      }`}
                    >
                      {col.label || col.title || col.key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {groups.length > 0
                  ? groups.map((grp, gIdx) => (
                      <React.Fragment key={grp.group_key ?? gIdx}>
                        <tr className="bg-gray-100/70 dark:bg-gray-700/60 font-semibold">
                          <td
                            colSpan={columns.length}
                            className="px-3 py-2 text-gray-900 dark:text-gray-100"
                          >
                            {grp.group_label || grp.label || grp.name}
                          </td>
                        </tr>
                        {renderRows(grp.rows || [])}
                      </React.Fragment>
                    ))
                  : renderRows(rows)}
              </tbody>
              {summary && (
                <tfoot>
                  <tr className="bg-gray-50/80 dark:bg-gray-700/40 border-t-2 border-gray-300 dark:border-gray-600 font-semibold text-gray-900 dark:text-gray-100">
                    {columns.map((col, idx) => {
                      const key = col.key || col.field;
                      if (idx === 0) {
                        return (
                          <td key={key || idx} className="px-3 py-2.5">
                            Total
                          </td>
                        );
                      }
                      const val = summary[key];
                      const isRight =
                        col.align === "right" ||
                        col.type === "currency" ||
                        col.format === "currency";
                      return (
                        <td
                          key={key || idx}
                          className={`px-3 py-2.5 ${
                            isRight ? "text-right tabular-nums" : ""
                          }`}
                        >
                          {val !== undefined ? fmtCell(val, col) : ""}
                        </td>
                      );
                    })}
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

export default PaymentsReceivedReport;
