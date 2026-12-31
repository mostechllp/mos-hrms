import React, { useState } from "react";
import {
  Settings, Save, QrCode, Clock, ShieldCheck, Ban, Eye, CheckCircle2,
} from "lucide-react";

/* ---------- page (matches PDF page 5) ---------- */

const SubscriptionSettingsPage = () => {
  const [upiId, setUpiId] = useState("yourname@bank");
  const [payeeName, setPayeeName] = useState("[YOUR BUSINESS NAME]");
  const [graceDays, setGraceDays] = useState(7);
  const [remindDays, setRemindDays] = useState("30, 7, 1");
  const [rules, setRules] = useState({
    blockLogin: true,
    keepAdminBilling: true,
    readOnlyData: true,
    disablePayroll: false,
  });

  const toggleRule = (key) => setRules((r) => ({ ...r, [key]: !r[key] }));

  const handleSave = () => {
    console.log({ upiId, payeeName, graceDays, remindDays, rules });
  };

  return (
    <div className="w-full overflow-x-hidden space-y-5 pb-8 px-1 sm:px-0">

      {/* heading */}
      <div className="flex justify-between items-center my-2 flex-wrap gap-3">
        <div>
          <h1 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent flex items-center gap-2">
            <Settings className="text-[#10b981] w-5 h-5 md:w-6 md:h-6" /> Subscription Settings
          </h1>
          <p className="text-[11px] md:text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Payment details, grace period, and access rules
          </p>
        </div>
        <button onClick={handleSave}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 transition-all shadow-md hover:shadow-lg">
          <Save className="w-4 h-4" /> Save changes
        </button>
      </div>

      {/* UPI details */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs overflow-hidden">
        <div className="px-4 md:px-5 py-3 md:py-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
          <QrCode className="w-4 h-4 md:w-5 md:h-5 text-[#10b981]" />
          <h2 className="text-sm md:text-base font-bold text-gray-800 dark:text-gray-200">UPI details</h2>
        </div>
        <div className="p-4 md:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">UPI ID</label>
            <input type="text" value={upiId} onChange={(e) => setUpiId(e.target.value)}
              className="mt-1 w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-400/40" />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Payee name</label>
            <input type="text" value={payeeName} onChange={(e) => setPayeeName(e.target.value)}
              className="mt-1 w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-400/40" />
          </div>
          <div className="md:col-span-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">UPI QR code</label>
            <div className="mt-1 rounded-xl border border-dashed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 p-6 text-center text-gray-400">
              <QrCode className="w-10 h-10 mx-auto mb-2" />
              <p className="text-[12px]">Upload or generate QR code</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grace period */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs overflow-hidden">
        <div className="px-4 md:px-5 py-3 md:py-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
          <Clock className="w-4 h-4 md:w-5 md:h-5 text-[#10b981]" />
          <h2 className="text-sm md:text-base font-bold text-gray-800 dark:text-gray-200">Grace period</h2>
        </div>
        <div className="p-4 md:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Days after expiry</label>
            <input type="number" min={0} value={graceDays} onChange={(e) => setGraceDays(Number(e.target.value))}
              className="mt-1 w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-400/40 tabular-nums" />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Remind before expiry (days)</label>
            <input type="text" value={remindDays} onChange={(e) => setRemindDays(e.target.value)} placeholder="30, 7, 1"
              className="mt-1 w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-400/40" />
            <p className="text-[10px] text-gray-400 mt-1">Comma-separated days.</p>
          </div>
        </div>
      </div>

      {/* Access rules */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs overflow-hidden">
        <div className="px-4 md:px-5 py-3 md:py-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 md:w-5 md:h-5 text-[#10b981]" />
          <h2 className="text-sm md:text-base font-bold text-gray-800 dark:text-gray-200">Access rules after grace</h2>
        </div>
        <div className="p-4 md:p-5 space-y-2">
          {[
            { key: "blockLogin", label: "Block employee login", icon: Ban },
            { key: "keepAdminBilling", label: "Keep admin billing access", icon: ShieldCheck },
            { key: "readOnlyData", label: "Allow read-only data view", icon: Eye },
            { key: "disablePayroll", label: "Disable payroll processing", icon: CheckCircle2 },
          ].map(({ key, label, icon: Icon }) => (
            <label key={key} className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 cursor-pointer hover:bg-gray-100/60 dark:hover:bg-gray-700/30 transition-colors">
              <input type="checkbox" checked={rules[key]} onChange={() => toggleRule(key)}
                className="w-4 h-4 rounded border-gray-300 text-green-500 focus:ring-green-400/40" />
              <Icon className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              <span className="text-xs md:text-sm text-gray-700 dark:text-gray-200 font-medium">{label}</span>
            </label>
          ))}
        </div>
      </div>

      <p className="text-[11px] md:text-xs text-gray-400 text-center py-4">
        Subscription settings control UPI collection, grace periods, and post-expiry access.
      </p>
    </div>
  );
};

export default SubscriptionSettingsPage;