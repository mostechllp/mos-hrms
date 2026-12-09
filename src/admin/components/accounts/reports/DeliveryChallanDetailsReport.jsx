import React from "react";
import { useSelector } from "react-redux";
import { fmtNum, ReportShell, ReportFooter, PeriodLine } from "./_shared";

const fmtAmt = (val) => {
  if (val === null || val === undefined) return "0.00";
  return fmtNum(val) || "0.00";
};

const fmtQty = (val) =>
  val === null || val === undefined
    ? "0"
    : Number(val).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const StatusBadge = ({ status }) => {
  if (!status) return <span className="text-gray-400">-</span>;
  const s = String(status).toLowerCase();
  const tone =
    s === "delivered" || s === "invoiced"
      ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
      : s === "returned" || s === "void"
      ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
      : "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300";
  return (
    <span className={`inline-block px-2 py-0.5 text-[10.5px] font-medium rounded-full capitalize ${tone}`}>
      {status}
    </span>
  );
};

const DeliveryChallanDetailsReport = () => {
  const { deliveryChallanDetailsData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={deliveryChallanDetailsData}
      requireRows={false}
    >
      {(data) => {
        const rows = data.rows || [];
        const groups = data.groups || [];
        const hasData = rows.length > 0 || groups.length > 0;

        if (!hasData) {
          return (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <p className="text-sm">No delivery challans found for the selected period.</p>
            </div>
          );
        }

        const renderRows = (list) =>
          list.map((row, idx) => (
            <tr
              key={row.id ?? idx}
              className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
            >
              <td className="px-3 py-2.5 font-medium text-blue-600 dark:text-blue-400">
                {row.challan_number || row.number || "-"}
              </td>
              <td className="px-3 py-2.5 text-gray-700 dark:text-gray-200">
                {row.challan_date || row.date || "-"}
              </td>
              <td className="px-3 py-2.5">
                <StatusBadge status={row.status} />
              </td>
              <td className="px-3 py-2.5 text-gray-700 dark:text-gray-200">
                {row.challan_type || "-"}
              </td>
              <td className="px-3 py-2.5 text-gray-900 dark:text-gray-100">
                {row.customer_name || row.customer || "-"}
              </td>
              <td className="px-3 py-2.5 text-right tabular-nums text-gray-700 dark:text-gray-200">
                {fmtQty(row.total_quantity ?? row.quantity)}
              </td>
              <td className="px-3 py-2.5 text-right tabular-nums font-medium text-gray-900 dark:text-gray-100">
                {fmtAmt(row.total ?? row.amount)}
              </td>
            </tr>
          ));

        const { summary } = data;

        return (
          <div className="max-w-full mx-auto overflow-x-auto">
            <PeriodLine data={data} />
            <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase tracking-wider">
                  <th className="px-3 py-2.5 text-left font-semibold">Delivery Challan#</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Date</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Status</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Challan Type</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Customer Name</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Total Quantity</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {groups.length > 0
                  ? groups.map((grp, gIdx) => (
                      <React.Fragment key={grp.group_key ?? gIdx}>
                        <tr className="bg-gray-100/70 dark:bg-gray-700/60 font-semibold">
                          <td colSpan={7} className="px-3 py-2 text-gray-900 dark:text-gray-100">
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
                    <td className="px-3 py-2.5" colSpan={5}>
                      Total
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtQty(summary.total_quantity)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtAmt(summary.total ?? summary.total_amount)}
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

export default DeliveryChallanDetailsReport;
