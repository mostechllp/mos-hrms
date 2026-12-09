import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const HorizontalPnlReport = () => {
  const { horizontalPnlData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell loading={loading} error={error} data={horizontalPnlData} requireRows={false}>
      {(data) => (
        <div className="max-w-6xl mx-auto overflow-x-auto">
          <PeriodLine data={data} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Assuming API returns leftSide/rightSide or similar. Adjust based on actual payload. */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 font-semibold text-sm">Expenses</div>
              <table className="w-full text-xs border-collapse">
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {data.leftRows?.map((row, idx) => (
                    <tr key={idx} className={row.isHeading ? "bg-gray-50 font-semibold" : ""}>
                      <td className="px-3 py-2">{row.label}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{fmtNum(row.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 font-semibold text-sm">Income</div>
              <table className="w-full text-xs border-collapse">
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {data.rightRows?.map((row, idx) => (
                    <tr key={idx} className={row.isHeading ? "bg-gray-50 font-semibold" : ""}>
                      <td className="px-3 py-2">{row.label}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{fmtNum(row.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <ReportFooter data={data} />
        </div>
      )}
    </ReportShell>
  );
};
export default HorizontalPnlReport;