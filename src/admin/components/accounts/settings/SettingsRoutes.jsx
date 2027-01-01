// src/pages/settings/SettingsRoutes.jsx
import { Routes, Route, Navigate, useParams } from "react-router-dom";
import SettingsLayout from "./SettingsLayout";
import AllSettings from "../../../pages/accounts/AllSettings";

import OrganizationProfile from "./OrganizationProfile";
import Branding from "./Branding";
import CustomDomain from "./CustomDomain";
import Locations from "./Locations";
import Networking from "./Networking";
import AIControlCenter from "./AIControlCenter";
import ManageSubscription from "./ManageSubscription";
import Users from "./Users";
import Roles from "./Roles";
import UserPreferences from "./UserPreferences";
import Taxes from "./Taxes";
import DirectTaxes from "./DirectTaxes";
import MsmeSettings from "./MsmeSettings";
import GeneralSettings from "./GeneralSettings";
import Currencies from "./Currencies";
import PaymentTerms from "./PaymentTerms";
import OpeningBalances from "./OpeningBalances";
import Reminders from "./Reminders";
import CustomerPortal from "./CustomerPortal";
import VendorPortal from "./VendorPortal";
import TransactionNumberSeries from "./TransactionNumberSeries";
import PdfTemplates from "./PdfTemplates";
import EmailNotifications from "./EmailNotifications";
import SmsNotifications from "./SmsNotifications";
import ReportingTags from "./ReportingTags";
import WebTabs from "./WebTabs";
import DigitalSignature from "./DigitalSignature";
import WorkflowRules from "./WorkflowRules";
import AutomationActions from "./AutomationActions";
import AutomationLogs from "./AutomationLogs";
import Schedules from "./Schedules";
import CustomersAndVendors from "./CustomersAndVendors";
import ItemsSettings from "./ItemsSettings";
import AccountantSettings from "./AccountantSettings";
import BankingSettings from "./BankingSettings";
import ProjectsSettings from "./ProjectsSettings";
import TimesheetSettings from "./TimesheetSettings";
import CustomerPayments from "./CustomerPayments";
import VendorPayments from "./VendorPayments";
import SalesQuotesSettings from "./SalesQuotesSettings";
import SalesOrdersSettings from "./SalesOrdersSettings";
import DeliveryChallansSettings from "./DeliveryChallansSettings";
import InvoicesSettings from "./InvoicesSettings";
import RecurringInvoicesSettings from "./RecurringInvoicesSettings";
import PaymentsReceivedSettings from "./PaymentsReceivedSettings";
import CreditNotesSettings from "./CreditNotesSettings";
import DeliveryNotesSettings from "./DeliveryNotesSettings";
import PackingSlipsSettings from "./PackingSlipsSettings";
import ExpensesSettings from "./ExpensesSettings";
import RecurringExpensesSettings from "./RecurringExpensesSettings";
import PurchaseOrdersSettings from "./PurchaseOrdersSettings";
import BillsSettings from "./BillsSettings";
import RecurringBillsSettings from "./RecurringBillsSettings";
import PaymentsMadeSettings from "./PaymentsMadeSettings";
import VendorCreditsSettings from "./VendorCreditsSettings";
import CustomModulesOverviewSettings from "./CustomModulesOverviewSettings";

const Placeholder = ({ title }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
    <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
    <p className="mt-2 text-sm text-gray-500">
      This setting page is coming soon.
    </p>
  </div>
);

const BUILT = {
  // Organization
  profile: OrganizationProfile,
  branding: Branding,
  "custom-domain": CustomDomain,
  locations: Locations,
  networking: Networking,
  "ai-control-center": AIControlCenter,
  "manage-subscription": ManageSubscription,

  users: Users,
  roles: Roles,
  "user-preferences": UserPreferences,

  // Taxes & Compliance
  taxes: Taxes,
  "direct-taxes": DirectTaxes,
  "msme-settings": MsmeSettings,

  // Setup & Configurations
  general: GeneralSettings,
  currencies: Currencies,
  "payment-terms": PaymentTerms,
  "opening-balances": OpeningBalances,
  reminders: Reminders,
  "customer-portal": CustomerPortal,
  "vendor-portal": VendorPortal,

  // Customization
  "transaction-number-series": TransactionNumberSeries,
  "pdf-templates": PdfTemplates,
  "email-notifications": EmailNotifications,
  "sms-notifications": SmsNotifications,
  "reporting-tags": ReportingTags,
  "web-tabs": WebTabs,
  "digital-signature": DigitalSignature,

  // Automation
  "workflow-rules": WorkflowRules,
  "automation-actions": AutomationActions,
  "automation-logs": AutomationLogs,
  schedules: Schedules,

  // Module Settings -> General
  "customers-vendors": CustomersAndVendors,
  items: ItemsSettings,
  accountant: AccountantSettings,
  banking: BankingSettings,
  projects: ProjectsSettings,
  timesheet: TimesheetSettings,

  // Online Payments
  "customer-payments": CustomerPayments,
  "vendor-payments": VendorPayments,

  // Sales
  "sales-quotes": SalesQuotesSettings,
  "sales-orders": SalesOrdersSettings,
  "delivery-challans": DeliveryChallansSettings,
  invoices: InvoicesSettings,
  "recurring-invoices": RecurringInvoicesSettings,
  "payments-received": PaymentsReceivedSettings,
  "credit-notes": CreditNotesSettings,
  "delivery-notes": DeliveryNotesSettings,
  "packing-slips": PackingSlipsSettings,

  // Purchases
  expenses: ExpensesSettings,
  "recurring-expenses": RecurringExpensesSettings,
  "purchase-orders": PurchaseOrdersSettings,
  bills: BillsSettings,
  "recurring-bills": RecurringBillsSettings,
  "payments-made": PaymentsMadeSettings,
  "vendor-credits": VendorCreditsSettings,
  "custom-modules-overview": CustomModulesOverviewSettings,
};

const titleize = (s) =>
  s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const DynamicSetting = () => {
  const { slug } = useParams();
  const Comp = BUILT[slug];
  return Comp ? <Comp /> : <Placeholder title={titleize(slug)} />;
};

const SettingsRoutes = () => (
  <Routes>
    {/* Index: grid only — no sidebar */}
    <Route
      index
      element={
        <SettingsLayout>
          <AllSettings />
        </SettingsLayout>
      }
    />

    {/* Child routes: sidebar + page */}
    <Route
      path=":slug"
      element={
        <SettingsLayout showSidebar>
          <DynamicSetting />
        </SettingsLayout>
      }
    />

    {/* Unknown → back to grid */}
    <Route path="*" element={<Navigate to="." replace />} />
  </Routes>
);

export default SettingsRoutes;
