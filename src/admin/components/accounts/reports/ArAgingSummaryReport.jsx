import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const DEFAULT_COLUMNS = [
  { key: "customer_name", label: "Customer Name", align: "left", type: "text" },
  { key: "current", label: "Current", align: "right", type: "currency" },
  { key: "bucket_1", label: "1-15 Days", align: "right", type: "currency" },
  { key: "bucket_2", label: "16-30 Days", align: "right", type: "currency" },
  { key: "bucket_3", label: "31-45 Days", align: "right", type: "currency" },
  { key: "bucket_over", label: "> 45 Days", align: "right", type: "currency" },
  { key: "total", label: "Total", align: "right", type: "currency" },
];

const fmtCell = (val, col) => {
  if (val === null || val === undefined || val === "") return "-";
  if (col.type === "currency" || col.format === "currency" || col.align === "right") {
    const num = Number(val);
    if (!Number.isNaN(num)) {
      return col.type === "count" || col.format === "number"
        ? num.toLocaleString("en-IN")
        : fmtNum(num) || "0.00";
    }
  }
  return val;
};

const ArAgingSummaryReport = () => {
  const { arAgingSummaryData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={arAgingSummaryData}
      requireRows={false}
    >
      {(data) => {
        const rows = data.rows || [];
        const groups = data.groups || [];
        const hasData = rows.length > 0 || groups.length > 0;

        if (!hasData) {
          return (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <p className="text-sm">No AR aging summary data for the selected criteria.</p>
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
              key={row.customer_id ?? idx}
              className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
            >
              {columns.map((col, cIdx) => {
                const key = col.key || col.field;
                const val =
                  row[key] ??
                  (key === "customer_name" ? row.customer ?? row.name : undefined);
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
                          <td colSpan={columns.length} className="px-3 py-2 text-gray-900 dark:text-gray-100">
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

export default ArAgingSummaryReport;
