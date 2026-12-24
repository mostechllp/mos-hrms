// src/admin/pages/crm/CrmSettings.jsx
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  GripVertical,
  Target,
  Building2,
  Activity,
  Package,
  Shield,
  Settings as SettingsIcon,
  Search,
  FileText,
  X,
} from "lucide-react";
import LeadSettings from "../../components/crm/settings/LeadSettings";
import OpportunitySettings from "../../components/crm/settings/OpportunitySettings";
import CustomerSettings from "../../components/crm/settings/CustomerSettings";
import ActivitySettings from "../../components/crm/settings/ActivitySettings";
import ProductSettings from "../../components/crm/settings/ProductSettings";
import PermissionSettings from "../../components/crm/settings/PermissionSettings";
import QuotationSettings from "../../components/crm/settings/QuotationSettings";

// ============================================================
// SECTION TABS
// ============================================================
const SECTIONS = [
  { key: "lead", label: "Lead Settings", shortLabel: "Lead", icon: Target },
  { key: "opportunity", label: "Opportunity Settings", shortLabel: "Opportunity", icon: GripVertical },
  { key: "customer", label: "Customer Settings", shortLabel: "Customer", icon: Building2 },
  { key: "activity", label: "Activity Settings", shortLabel: "Activity", icon: Activity },
  { key: "quotation", label: "Quotation Settings", shortLabel: "Quotation", icon: FileText },
  { key: "product", label: "Product Settings", shortLabel: "Product", icon: Package },
  { key: "permissions", label: "CRM Permissions", shortLabel: "Permissions", icon: Shield },
];

const DEFAULT_TAB = "lead";

// ============================================================
// MAIN COMPONENT
// ============================================================
const CrmSettings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const qParam = searchParams.get("q") || "";

  const activeSection = SECTIONS.some((s) => s.key === tabParam)
    ? tabParam
    : DEFAULT_TAB;

  const [sidebarSearch, setSidebarSearch] = useState(qParam);

  const handleTabChange = (key) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", key);
    setSearchParams(next, { replace: true });
  };

  const handleSearchChange = (val) => {
    setSidebarSearch(val);
    const next = new URLSearchParams(searchParams);
    if (val) next.set("q", val);
    else next.delete("q");
    setSearchParams(next, { replace: true });
  };

  const filteredSections = useMemo(() => {
    const q = sidebarSearch.toLowerCase().trim();
    if (!q) return SECTIONS;
    return SECTIONS.filter((s) => s.label.toLowerCase().includes(q));
  }, [sidebarSearch]);

  return (
    <div className="w-full overflow-x-hidden px-2 md:px-4">
      {/* ---- Header ---- */}
      <div className="flex flex-wrap justify-between items-center mb-4 md:mb-6 gap-3">
        <div>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            CRM Settings
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            Configure lists, workflows, and defaults used across CRM forms
          </p>
        </div>
      </div>

      

      {/* ---- Two-column layout (independent scroll) ---- */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4 md:gap-6 lg:h-[calc(100vh-13.5rem)] lg:overflow-hidden">
        {/* Sidebar */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-soft p-3 flex flex-col lg:h-full lg:overflow-hidden">
          {/* Sidebar search */}
          <div className="relative mb-3 shrink-0">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={sidebarSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search sections…"
              className="w-full pl-9 pr-8 py-1.5 text-xs md:text-sm bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 rounded-full text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition"
            />
            {sidebarSearch && (
              <button
                onClick={() => handleSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Scrollable section list */}
          <div className="flex-1 overflow-y-auto scrollbar-thin space-y-1 pr-1">
            {filteredSections.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">
                No sections match "{sidebarSearch}"
              </p>
            ) : (
              filteredSections.map((sec) => {
                const Icon = sec.icon;
                const active = activeSection === sec.key;
                return (
                  <button
                    key={sec.key}
                    onClick={() => handleTabChange(sec.key)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-left text-xs md:text-sm font-medium transition-colors ${
                      active
                        ? "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border border-green-500/30"
                        : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 border border-transparent"
                    }`}
                  >
                    <Icon
                      size={15}
                      className={
                        active
                          ? "text-green-600 dark:text-green-400 shrink-0"
                          : "text-gray-400 shrink-0"
                      }
                    />
                    <span className="truncate">{sec.label}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right content — independently scrollable */}
        <div className="min-w-0 bg-white/40 dark:bg-gray-800/40 rounded-xl border border-gray-200 dark:border-gray-700 shadow-soft flex flex-col lg:h-full lg:overflow-hidden">
          <div className="flex-1 overflow-y-auto scrollbar-thin p-4 md:p-5">
            {activeSection === "lead" && <LeadSettings />}
            {activeSection === "opportunity" && <OpportunitySettings />}
            {activeSection === "customer" && <CustomerSettings />}
            {activeSection === "activity" && <ActivitySettings />}
            {activeSection === "quotation" && <QuotationSettings />}
            {activeSection === "product" && <ProductSettings />}
            {activeSection === "permissions" && <PermissionSettings />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CrmSettings;