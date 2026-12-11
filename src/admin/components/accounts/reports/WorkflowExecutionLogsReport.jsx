import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const WorkflowExecutionLogsReport = () => {
  const { workflowExecutionLogsData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={workflowExecutionLogsData}
      emptyMessage="No workflow execution logs found for the selected period."
    >
      {(data) => {
        const { columns = [], rows = [], summary } = data;
        const visibleColumns = columns.length
          ? columns
          : [
              { key: "time", label: "Time" },
              { key: "workflow", label: "Workflow" },
              { key: "record_name", label: "Record Name" },
              { key: "triggered_by", label: "Triggered By" },
              { key: "event_type", label: "Event Type" },
              { key: "workflow_triggered", label: "Workflow Triggered" },
              { key: "execution_status", label: "Execution Status" },
            ];
        const cell = (col, v) => {
          if (v === null || v === undefined || v === "") return "-";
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
                    key={row.id ?? row.log_id ?? i}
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
                    <td className="px-3 py-2.5" colSpan={visibleColumns.length}>
                      Total: {summary.total_logs ?? summary.count ?? rows.length}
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

export default WorkflowExecutionLogsReport;