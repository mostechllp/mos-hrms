import React from "react";
import { useSelector } from "react-redux";
import { ReportShell, ReportFooter, PeriodLine } from "./_shared";

const fmtCount = (val) =>
  val === null || val === undefined ? "0" : Number(val).toLocaleString("en-IN");

const StatusBadge = ({ status }) => {
  if (!status) return <span className="text-gray-400">-</span>;
  const s = String(status).toLowerCase();
  const tone =
    s === "active" || s === "success" || s === "synced" || s === "completed"
      ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
      : s === "failed" || s === "error" || s === "inactive"
      ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
      : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
  return (
    <span className={`inline-block px-2 py-0.5 text-[10.5px] font-medium rounded-full capitalize ${tone}`}>
      {status}
    </span>
  );
};

const SalesChannelSyncSummaryReport = () => {
  const { salesChannelSyncData, loading, error } = useSelector(
    (s) => s.accountReports || {}
  );

  return (
    <ReportShell
      loading={loading}
      error={error}
      data={salesChannelSyncData}
      emptyMessage="No sales channel sync records found for the selected period."
    >
      {(data) => {
        const { rows = [], summary } = data;
        return (
          <div className="max-w-full mx-auto overflow-x-auto">
            <PeriodLine data={data} />
            <table className="w-full text-xs md:text-[12.5px] whitespace-nowrap border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-[11px] text-gray-500 uppercase tracking-wider">
                  <th className="px-3 py-2.5 text-left font-semibold">Channel</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Type</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Store</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Status</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Last Sync Status</th>
                  <th className="px-3 py-2.5 text-left font-semibold">Last Synced At</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Total Syncs</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Successful</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Failed</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Orders</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Invoices</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Items</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Customers</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Failed Records</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {rows.map((row, idx) => (
                  <tr
                    key={row.channel_id ?? idx}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
                  >
                    <td className="px-3 py-2.5 font-medium text-gray-900 dark:text-gray-100">
                      {row.channel_name}
                    </td>
                    <td className="px-3 py-2.5 text-gray-700 dark:text-gray-200">
                      {row.channel_type || "-"}
                    </td>
                    <td className="px-3 py-2.5 text-gray-700 dark:text-gray-200">
                      {row.store_name || "-"}
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={row.last_sync_status} />
                    </td>
                    <td className="px-3 py-2.5 text-gray-600 dark:text-gray-300">
                      {row.last_synced_at || "-"}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-900 dark:text-gray-100">
                      {fmtCount(row.total_syncs)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-green-600 dark:text-green-400">
                      {fmtCount(row.successful_syncs)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-red-500">
                      {fmtCount(row.failed_syncs)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-700 dark:text-gray-200">
                      {fmtCount(row.orders_synced)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-700 dark:text-gray-200">
                      {fmtCount(row.invoices_synced)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-700 dark:text-gray-200">
                      {fmtCount(row.items_synced)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-gray-700 dark:text-gray-200">
                      {fmtCount(row.customers_synced)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-red-500">
                      {fmtCount(row.failed_records)}
                    </td>
                  </tr>
                ))}
              </tbody>
              {summary && (
                <tfoot>
                  <tr className="bg-gray-50/80 dark:bg-gray-700/40 border-t-2 border-gray-300 dark:border-gray-600 font-semibold text-gray-900 dark:text-gray-100">
                    <td className="px-3 py-2.5" colSpan={6}>
                      Total
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtCount(summary.total_syncs)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-green-600 dark:text-green-400">
                      {fmtCount(summary.successful_syncs)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-red-500">
                      {fmtCount(summary.failed_syncs)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtCount(summary.orders_synced)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtCount(summary.invoices_synced)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtCount(summary.items_synced)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {fmtCount(summary.customers_synced)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-red-500">
                      {fmtCount(summary.failed_records)}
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

export default SalesChannelSyncSummaryReport;
