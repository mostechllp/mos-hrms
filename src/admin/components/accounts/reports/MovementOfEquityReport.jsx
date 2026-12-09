import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const MovementOfEquityReport = () => {
  const { movementEquityData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell loading={loading} error={error} data={movementEquityData}>
      {(data) => (
        <div className="max-w-6xl mx-auto overflow-x-auto">
          <PeriodLine data={data} />
          <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase">
                <th className="px-3 py-2.5 text-left font-semibold">Particulars</th>
                <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {data.rows?.map((row, idx) => (
                <tr key={idx} className={row.isTotal ? "font-bold bg-green-50/40" : "hover:bg-gray-50"}>
                  <td className={`px-3 py-2.5 ${row.indent ? "pl-8" : ""}`}>{row.label}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{fmtNum(row.amount)}</td>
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
export default MovementOfEquityReport;