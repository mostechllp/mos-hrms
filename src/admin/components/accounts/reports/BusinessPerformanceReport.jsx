import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const BusinessPerformanceReport = () => {
  const { bizPerfData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell loading={loading} error={error} data={bizPerfData}>
      {(data) => (
        <div className="max-w-6xl mx-auto overflow-x-auto">
          <PeriodLine data={data} />
          {data.kpiCards && (
            <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-3">
              {data.kpiCards.map((card, idx) => (
                <div key={idx} className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800/60">
                  <p className="text-[11px] text-gray-500 uppercase">{card.title}</p>
                  <p className="text-lg font-semibold mt-1">{card.value}</p>
                </div>
              ))}
            </div>
          )}
          <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase">
                <th className="px-3 py-2.5 text-left font-semibold">Month</th>
                <th className="px-3 py-2.5 text-right font-semibold">Ratio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {data.rows?.map((row, idx) => (
                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/40">
                  <td className="px-3 py-2.5">{row.month}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{fmtNum(row.ratio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ReportFooter data={data} />
        </div>
      )}
    </ReportShell>
  );
};
export default BusinessPerformanceReport;