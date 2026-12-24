// src/admin/pages/CRM/AddCustomer.jsx
import { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Save, UserPlus, X, Loader, ChevronRight } from "lucide-react";
import { showToast } from "../../../components/common/Toast";
import SearchableSelect from "../../../components/common/SearchableSelect";
import DateInput from "../../components/common/DateInput";
import {
  fetchCustomerFormOptions,
  fetchCustomerById,
  createCustomer,
  updateCustomer,
  fromCustomerApi,
} from "../../store/slices/customerSlice";

// Country-specific configuration.
const COUNTRY_CONFIG = {
  UAE: {
    taxLabel: "TRN / VAT No.",
    taxPlaceholder: "e.g. 100123456700003",
    stateLabel: "Emirate",
    statePlaceholder: "Select emirate...",
    states: [
      "Abu Dhabi",
      "Dubai",
      "Sharjah",
      "Ajman",
      "Umm Al Quwain",
      "Ras Al Khaimah",
      "Fujairah",
    ],
  },
  India: {
    taxLabel: "Tax / GST No.",
    taxPlaceholder: "e.g. 22AAAAA0000A1Z5",
    stateLabel: "State",
    statePlaceholder: "Select state...",
    states: null,
  },
  __default: {
    taxLabel: "Tax / VAT No.",
    taxPlaceholder: "",
    stateLabel: "State / Region",
    statePlaceholder: "Select state...",
    states: null,
  },
};

const getCountryConfig = (country) =>
  COUNTRY_CONFIG[country] || COUNTRY_CONFIG.__default;

const emptyForm = {
  customerId: "",
  customerType: "Company",
  companyName: "",
  industry: "",
  registrationNumber: "",
  taxNumber: "",
  website: "",
  status: "Active",
  customerSince: new Date().toISOString().split("T")[0],
  assignedTo: "",
  billingAddress: "",
  shippingAddress: "",
  city: "",
  state: "",
  country: "UAE",
  postalCode: "",
  contactName: "",
  contactDesignation: "",
  contactEmail: "",
  contactPhone: "",
  contactAltPhone: "",
  preferredComm: "Email",
  category: "Customer",
  source: "",
  paymentTerms: "",
  creditLimit: "0",
  notes: "",
};

// ---- shared input style (matches AddLead / CustomerForm) ----
const inputCls =
  "w-full px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition";

// ---- small pieces ----
const Field = ({ label, required, children, hint, className = "" }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-300">
      {label}
      {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {hint && <p className="text-[11px] text-gray-400">{hint}</p>}
  </div>
);

const Input = (props) => <input {...props} className={inputCls} />;

const Textarea = (props) => (
  <textarea {...props} className={`${inputCls} resize-none`} />
);

const Card = ({ title, description, children, className = "" }) => (
  <section
    className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-soft ${className}`}
  >
    {(title || description) && (
      <div className="px-5 sm:px-6 pt-5 pb-1">
        {title && (
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 tracking-tight">
            {title}
          </h2>
        )}
        {description && (
          <p className="text-xs text-gray-500 mt-0.5">{description}</p>
        )}
      </div>
    )}
    <div className="px-5 sm:px-6 py-5">{children}</div>
  </section>
);

const strOptions = (arr) => (arr || []).map((v) => ({ value: v, label: v }));

const AddCustomer = () => {
  const { customerId: routeId } = useParams();
  const isEdit = Boolean(routeId);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { options, currentCustomer, currentCustomerLoading, submitting } =
    useSelector((state) => state.customers);

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    dispatch(fetchCustomerFormOptions());
  }, [dispatch]);

  useEffect(() => {
    if (isEdit && routeId) {
      dispatch(fetchCustomerById(routeId));
    }
  }, [dispatch, isEdit, routeId]);

  useEffect(() => {
    if (isEdit && currentCustomer) {
      const mapped = fromCustomerApi(currentCustomer);
      setForm({
        ...emptyForm,
        ...mapped,
        assignedTo: mapped.assignedTo ? String(mapped.assignedTo) : "",
        creditLimit:
          mapped.creditLimit !== "" && mapped.creditLimit != null
            ? String(mapped.creditLimit)
            : "0",
        country: mapped.country || "UAE",
      });
    }
  }, [isEdit, currentCustomer]);

  const update = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const countryConfig = useMemo(
    () => getCountryConfig(form.country),
    [form.country],
  );

  const stateOptions = useMemo(() => {
    if (countryConfig.states) {
      return strOptions(countryConfig.states);
    }
    return strOptions(options.states);
  }, [countryConfig, options.states]);

  const handleCountryChange = (newCountry) => {
    setForm((prev) => {
      const cfg = getCountryConfig(newCountry);
      const validStates = cfg.states || options.states || [];
      const stateStillValid = validStates.includes(prev.state);
      return {
        ...prev,
        country: newCountry,
        state: stateStillValid ? prev.state : "",
      };
    });
  };

  const validate = () => {
    if (!form.companyName.trim()) {
      showToast("Company name is required", "error");
      return false;
    }
    if (!form.assignedTo) {
      showToast("Please assign an account manager", "error");
      return false;
    }
    if (!form.contactName.trim()) {
      showToast("Primary contact name is required", "error");
      return false;
    }
    if (!form.paymentTerms) {
      showToast("Payment terms are required", "error");
      return false;
    }
    return true;
  };

  const submit = async (afterSuccess) => {
    if (!validate()) return;
    try {
      const payload = {
        ...form,
        creditLimit:
          form.creditLimit === "" || form.creditLimit == null
            ? 0
            : Number(form.creditLimit),
      };

      if (isEdit) {
        await dispatch(updateCustomer({ id: routeId, data: payload })).unwrap();
        showToast("Customer updated successfully", "success");
      } else {
        await dispatch(createCustomer(payload)).unwrap();
        showToast("Customer created successfully", "success");
      }
      afterSuccess?.();
    } catch (err) {
      showToast(err || "Failed to save customer", "error");
    }
  };

  const handleSave = () => submit(() => navigate("/admin/crm/customers"));
  const handleSaveAndAddContact = () =>
    submit((created) => {
      const id = created?.id || routeId;
      showToast("Customer saved. Add contact from the detail page.", "success");
      if (id) navigate(`/admin/crm/customers/${id}`);
    });

  const accountManagerOptions = (options.account_managers || []).map((a) => ({
    value: String(a.id),
    label: a.designation ? `${a.name} — ${a.designation}` : a.name,
  }));

  const customerTypeOptions = strOptions(options.customer_types);
  const statusOptions = strOptions(options.customer_statuses);
  const industryOptions = strOptions(options.industries);
  const countryOptions = strOptions(options.countries);
  const preferredCommOptions = strOptions(options.preferred_communication);
  const categoryOptions = strOptions(options.customer_categories);
  const sourceOptions = strOptions(options.customer_sources);
  const paymentTermsOptions = strOptions(options.payment_terms);

  if (isEdit && currentCustomerLoading && !currentCustomer) {
    return (
      <div className="w-full max-w-5xl mx-auto py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-hidden pb-24 px-2 md:px-4">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-start mb-4 md:mb-6 gap-3">
        <div className="min-w-0">
          <nav className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-1.5 flex-wrap">
            <Link
              to="/admin/dashboard"
              className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Home
            </Link>
            <ChevronRight size={11} className="text-gray-400" />
            <Link
              to="/admin/crm/customers"
              className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Customers
            </Link>
            <ChevronRight size={11} className="text-gray-400" />
            <span className="text-gray-700 dark:text-gray-300 font-medium truncate">
              {isEdit ? form.companyName || "Edit" : "New"}
            </span>
          </nav>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            {isEdit ? "Edit customer" : "New customer"}
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {isEdit
              ? "Update this customer's company, contact, and business details"
              : "Add a customer to track deals, contacts, and account history"}
          </p>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors shrink-0"
          title="Close"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>

      <div className="space-y-4">
        {/* A — Company */}
        <Card
          title="Company details"
          description="Who this customer is and how they appear across deals"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
            {isEdit && (
              <Field label="Customer ID">
                <Input
                  value={form.customerId}
                  readOnly
                  disabled
                  className="!bg-gray-50 dark:!bg-gray-800/50 cursor-not-allowed"
                />
              </Field>
            )}
            <Field label="Customer type">
              <SearchableSelect
                value={form.customerType}
                onChange={(v) => update("customerType", v)}
                options={customerTypeOptions}
                placeholder="Select type..."
              />
            </Field>
            <Field label="Company name" required>
              <Input
                value={form.companyName}
                onChange={(e) => update("companyName", e.target.value)}
                placeholder="e.g. Acme Corp"
              />
            </Field>
            <Field label="Industry">
              <SearchableSelect
                value={form.industry}
                onChange={(v) => update("industry", v)}
                options={industryOptions}
                placeholder="Select industry..."
              />
            </Field>
            <Field label="Company registration no.">
              <Input
                value={form.registrationNumber}
                onChange={(e) => update("registrationNumber", e.target.value)}
              />
            </Field>
            <Field label={countryConfig.taxLabel}>
              <Input
                value={form.taxNumber}
                onChange={(e) => update("taxNumber", e.target.value)}
                placeholder={countryConfig.taxPlaceholder}
              />
            </Field>
            <Field label="Website">
              <Input
                type="url"
                value={form.website}
                onChange={(e) => update("website", e.target.value)}
                placeholder="https://example.com"
              />
            </Field>
            <Field label="Customer status">
              <SearchableSelect
                value={form.status}
                onChange={(v) => update("status", v)}
                options={statusOptions}
              />
            </Field>
            <Field label="Customer since">
              <DateInput
                value={form.customerSince}
                onChange={(val) => update("customerSince", val)}
                type="general"
                placeholder="dd/mm/yyyy"
                className="!bg-white dark:!bg-gray-800 !border-gray-200 dark:!border-gray-700 !rounded-lg !text-sm !px-3 !py-2"
              />
            </Field>
            <Field label="Assigned account manager" required>
              <SearchableSelect
                value={form.assignedTo}
                onChange={(v) => update("assignedTo", v)}
                options={accountManagerOptions}
                placeholder="Select account manager..."
                searchPlaceholder="Search..."
              />
            </Field>
          </div>
        </Card>

        {/* B — Address */}
        <Card
          title="Address"
          description="Where this customer is billed and where services are delivered"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
            <div className="md:col-span-2">
              <Field label="Billing address">
                <Textarea
                  rows={2}
                  value={form.billingAddress}
                  onChange={(e) => update("billingAddress", e.target.value)}
                />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Shipping / service address">
                <Textarea
                  rows={2}
                  value={form.shippingAddress}
                  onChange={(e) => update("shippingAddress", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Country">
              <SearchableSelect
                value={form.country}
                onChange={handleCountryChange}
                options={countryOptions}
                placeholder="Select country..."
              />
            </Field>
            <Field label={countryConfig.stateLabel}>
              <SearchableSelect
                value={form.state}
                onChange={(v) => update("state", v)}
                options={stateOptions}
                placeholder={countryConfig.statePlaceholder}
              />
            </Field>
            <Field label="City">
              <Input
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
              />
            </Field>
            <Field label="Postal code">
              <Input
                value={form.postalCode}
                onChange={(e) => update("postalCode", e.target.value)}
              />
            </Field>
          </div>
        </Card>

        {/* C — Contact */}
        <Card
          title="Primary contact"
          description="The main person we'll reach out to for this account"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
            <Field label="Contact person name" required>
              <Input
                value={form.contactName}
                onChange={(e) => update("contactName", e.target.value)}
                placeholder="e.g. Ramesh Kumar"
              />
            </Field>
            <Field label="Designation">
              <Input
                value={form.contactDesignation}
                onChange={(e) => update("contactDesignation", e.target.value)}
              />
            </Field>
            <Field label="Email">
              <Input
                type="email"
                value={form.contactEmail}
                onChange={(e) => update("contactEmail", e.target.value)}
              />
            </Field>
            <Field label="Phone">
              <Input
                value={form.contactPhone}
                onChange={(e) => update("contactPhone", e.target.value)}
              />
            </Field>
            <Field label="Alternate phone">
              <Input
                value={form.contactAltPhone}
                onChange={(e) => update("contactAltPhone", e.target.value)}
              />
            </Field>
            <Field label="Preferred communication">
              <SearchableSelect
                value={form.preferredComm}
                onChange={(v) => update("preferredComm", v)}
                options={preferredCommOptions}
              />
            </Field>
          </div>
        </Card>

        {/* D — Business */}
        <Card
          title="Business details"
          description="Commercial terms, categorization, and internal notes"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
            <Field label="Customer category">
              <SearchableSelect
                value={form.category}
                onChange={(v) => update("category", v)}
                options={categoryOptions}
              />
            </Field>
            <Field label="Customer source">
              <SearchableSelect
                value={form.source}
                onChange={(v) => update("source", v)}
                options={sourceOptions}
                placeholder="Select source..."
              />
            </Field>
            <Field label="Payment terms" required>
              <SearchableSelect
                value={form.paymentTerms}
                onChange={(v) => update("paymentTerms", v)}
                options={paymentTermsOptions}
                placeholder="Select terms..."
              />
            </Field>
            <Field label="Credit limit" hint="Defaults to 0">
              <Input
                type="number"
                value={form.creditLimit}
                onChange={(e) => update("creditLimit", e.target.value)}
                placeholder="0"
              />
            </Field>
          </div>
          <div className="mt-5">
            <Field label="Notes">
              <Textarea
                rows={3}
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
              />
            </Field>
          </div>
        </Card>
      </div>

      {/* Sticky footer */}
      <div className="sticky bottom-0 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-gradient-to-t from-gray-50 dark:from-gray-900 via-gray-50/95 dark:via-gray-900/95 to-transparent">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={submitting}
            className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveAndAddContact}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-medium text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-full hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors disabled:opacity-50"
          >
            <UserPlus size={13} /> Save & Add Contact
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader size={13} className="animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save size={13} /> {isEdit ? "Save changes" : "Create customer"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddCustomer;