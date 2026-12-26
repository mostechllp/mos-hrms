// src/admin/pages/CRM/AddLead.jsx
import { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Save,
  Plus,
  CalendarClock,
  X,
  Loader,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { showToast } from "../../../components/common/Toast";
import SearchableSelect from "../../../components/common/SearchableSelect";
import {
  fetchLeadFormOptions,
  fetchLeadById,
  createLead,
  updateLead,
  fromLeadApi,
} from "../../store/slices/leadSlice";
import {
  createLeadSource,
  createLeadStatus,
  createLeadPriority,
  fetchLeadSources,
  fetchLeadStatuses,
  fetchLeadPriorities,
} from "../../store/slices/crmSettingsSlice";
import { TimeInput } from "../../components/common/TimeInput";
import DateInput from "../../components/common/DateInput";
import { countries, getCountryFlag } from "../../utils/countries";

// ----------------------------------------------------
// Dynamic field labels based on selected country
// ----------------------------------------------------
const getRegionLabels = (countryName) => {
  const c = (countryName || "").toLowerCase();
  if (c === "united arab emirates" || c === "uae")
    return { state: "Emirate", postal: "Postal Code" };
  if (c === "united kingdom" || c === "uk")
    return { state: "County", postal: "Postcode" };
  if (c === "united states" || c === "usa")
    return { state: "State", postal: "ZIP Code" };
  if (c === "canada")
    return { state: "Province", postal: "Postal Code" };
  if (c === "australia")
    return { state: "State", postal: "Postcode" };
  if (c === "india")
    return { state: "State", postal: "PIN Code" };
  return { state: "State", postal: "Postal Code" };
};

const emptyForm = {
  leadId: "",
  leadType: "Company",
  leadName: "",
  companyName: "",
  designation: "",
  industry: "",
  website: "",
  leadSource: "",
  leadStatus: "New",
  priority: "Medium",
  email: "",
  primaryPhone: "",
  alternatePhone: "",
  address: "",
  city: "",
  state: "",
  country: "United Arab Emirates",
  postalCode: "",
  assignedSalespersonId: "",
  salesTeam: "",
  expectedValue: "0",
  expectedClosingDate: "",
  interestedProducts: [],
  notes: "",
  nextFollowUpDate: "",
  nextFollowUpTime: "",
  followUpType: "Call",
  followUpNotes: "",
};

// ---- shared input style (matches CustomerForm's green focus ring) ----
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

// ----------------------------------------------------
// Inline "Add new" popover — used by SearchableSelect's onAddNew
// ----------------------------------------------------
const AddNewInline = ({
  open,
  title,
  placeholder,
  submitting,
  error,
  onCancel,
  onSubmit,
}) => {
  const [value, setValue] = useState("");

  useEffect(() => {
    if (open) setValue("");
  }, [open]);

  if (!open) return null;

  const submit = async () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    await onSubmit(trimmed);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-xl">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-3 tracking-tight">
          {title}
        </h3>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
            if (e.key === "Escape" && !submitting) onCancel();
          }}
          placeholder={placeholder}
          disabled={submitting}
          className={inputCls}
        />
        {error && (
          <p className="text-[11px] text-red-600 dark:text-red-400 mt-2">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={submitting || !value.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting && <Loader size={12} className="animate-spin" />}
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

const strOptions = (arr) => (arr || []).map((v) => ({ value: v, label: v }));

const AddLead = () => {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isEdit = Boolean(leadId);

  const [quickAdd, setQuickAdd] = useState({
    open: false,
    type: null,
    submitting: false,
    error: null,
  });

  const openQuickAdd = (type) =>
    setQuickAdd({ open: true, type, submitting: false, error: null });

  const closeQuickAdd = () =>
    setQuickAdd({ open: false, type: null, submitting: false, error: null });

  const submitQuickAdd = async (name) => {
    const { type } = quickAdd;
    setQuickAdd((q) => ({ ...q, submitting: true, error: null }));

    try {
      if (type === "source") {
        await dispatch(createLeadSource({ name })).unwrap();
        dispatch(fetchLeadSources());
        dispatch(fetchLeadFormOptions());
        update("leadSource", name);
        showToast("Lead source created", "success");
      } else if (type === "status") {
        await dispatch(
          createLeadStatus({ name, color: "#6b7280", is_default: false }),
        ).unwrap();
        dispatch(fetchLeadStatuses());
        dispatch(fetchLeadFormOptions());
        update("leadStatus", name);
        showToast("Lead status created", "success");
      } else if (type === "priority") {
        await dispatch(createLeadPriority({ name, color: "#6b7280" })).unwrap();
        dispatch(fetchLeadPriorities());
        dispatch(fetchLeadFormOptions());
        update("priority", name);
        showToast("Lead priority created", "success");
      }
      closeQuickAdd();
    } catch (err) {
      setQuickAdd((q) => ({
        ...q,
        submitting: false,
        error: typeof err === "string" ? err : "Failed to create",
      }));
    }
  };

  const { options, currentLead, currentLeadLoading, submitting } = useSelector(
    (state) => state.leads,
  );

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    dispatch(fetchLeadFormOptions());
  }, [dispatch]);

  useEffect(() => {
    if (isEdit && leadId) {
      dispatch(fetchLeadById(leadId));
    }
  }, [dispatch, isEdit, leadId]);

  useEffect(() => {
    if (isEdit && currentLead) {
      const mapped = fromLeadApi(currentLead);
      let nextDate = "";
      let nextTime = "";

      const rawFollowUp =
        mapped.nextFollowUpAt ||
        currentLead.next_follow_up_at ||
        currentLead.next_follow_up_date ||
        currentLead.follow_up_date ||
        "";

      if (rawFollowUp) {
        const delimiter = rawFollowUp.includes("T")
          ? "T"
          : rawFollowUp.includes(" ")
            ? " "
            : null;

        if (delimiter) {
          const [d, t] = rawFollowUp.split(delimiter);
          nextDate = d || "";
          nextTime = t ? t.slice(0, 5) : "";
        } else {
          nextDate = rawFollowUp.substring(0, 10);
        }
      }

      if (
        !nextTime &&
        (currentLead.next_follow_up_time || currentLead.follow_up_time)
      ) {
        nextTime = String(
          currentLead.next_follow_up_time || currentLead.follow_up_time,
        ).slice(0, 5);
      }

      setForm({
        ...emptyForm,
        ...mapped,
        assignedSalespersonId: mapped.assignedSalespersonId
          ? String(mapped.assignedSalespersonId)
          : "",
        expectedValue:
          mapped.expectedValue !== "" && mapped.expectedValue != null
            ? String(mapped.expectedValue)
            : "0",
        nextFollowUpDate: nextDate,
        nextFollowUpTime: nextTime,
      });
    }
  }, [isEdit, currentLead]);

  const update = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const toggleProduct = (product) => {
    setForm((prev) => {
      const exists = prev.interestedProducts.includes(product);
      return {
        ...prev,
        interestedProducts: exists
          ? prev.interestedProducts.filter((p) => p !== product)
          : [...prev.interestedProducts, product],
      };
    });
  };

  const validate = () => {
    if (!form.leadName.trim()) {
      showToast("Lead name is required", "error");
      return false;
    }
    if (!form.assignedSalespersonId) {
      showToast("Please assign a salesperson", "error");
      return false;
    }
    return true;
  };

  const submitLead = async (afterSuccess) => {
    if (!validate()) return;
    try {
      const nextFollowUpAt =
        form.nextFollowUpDate && form.nextFollowUpTime
          ? `${form.nextFollowUpDate} ${form.nextFollowUpTime}:00`
          : form.nextFollowUpDate
            ? `${form.nextFollowUpDate} 00:00:00`
            : "";

      const payload = {
        ...form,
        nextFollowUpAt,
        expectedValue:
          form.expectedValue === "" || form.expectedValue == null
            ? 0
            : Number(form.expectedValue),
      };

      if (isEdit) {
        await dispatch(updateLead({ id: leadId, data: payload })).unwrap();
        showToast("Lead updated successfully", "success");
      } else {
        await dispatch(createLead(payload)).unwrap();
        showToast("Lead created successfully", "success");
      }
      afterSuccess?.();
    } catch (err) {
      showToast(err || "Failed to save lead", "error");
    }
  };

  const handleSave = () => submitLead(() => navigate("/admin/crm/leads"));
  const handleSaveAndAddAnother = () => {
    if (isEdit) {
      submitLead(() => {});
      return;
    }
    submitLead(() => setForm(emptyForm));
  };
  const handleSaveAndScheduleFollowUp = () => {
    submitLead((created) => {
      const newId = created?.id || created?.lead_id || leadId;
      if (newId) navigate(`/admin/crm/leads/${newId}`);
      else navigate("/admin/crm/leads");
    });
  };

  const salespersonOptions = (options.salespersons || []).map((s) => ({
    value: String(s.id),
    label: s.designation ? `${s.name} — ${s.designation}` : s.name,
  }));

  const leadTypeOptions = strOptions(options.lead_types);
  const industryOptions = strOptions(options.industries);
  const leadSourceOptions = strOptions(options.lead_sources);
  const leadStatusOptions = strOptions(options.lead_statuses);
  const priorityOptions = strOptions(options.priorities);
  const salesTeamOptions = strOptions(options.sales_teams);
  const followUpTypeOptions = strOptions(options.follow_up_types);

  const countryOptions = useMemo(
    () =>
      countries.map((c) => ({
        value: c.name,
        label: `${getCountryFlag(c.code)} ${c.name}`,
      })),
    [],
  );

  const regionLabels = useMemo(
    () => getRegionLabels(form.country),
    [form.country],
  );

  if (isEdit && currentLeadLoading && !currentLead) {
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
              to="/admin/crm/leads"
              className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Leads
            </Link>
            <ChevronRight size={11} className="text-gray-400" />
            <span className="text-gray-700 dark:text-gray-300 font-medium truncate">
              {isEdit ? form.leadName || "Edit" : "New"}
            </span>
          </nav>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
            {isEdit ? "Edit lead" : "New lead"}
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {isEdit
              ? "Update this lead's details, contact, and follow-up plan"
              : "Add a lead to track it through your sales pipeline"}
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

      {/* Error banner (inline quick-add error, if open) */}
      {quickAdd.error && (
        <div className="mb-4 flex items-start gap-2 px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs md:text-sm text-red-700 dark:text-red-300">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{quickAdd.error}</span>
        </div>
      )}

      <div className="space-y-4">
        {/* A. Basic */}
        <Card
          title="Basic information"
          description="Who this lead is and how they appear across your pipeline"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
            {isEdit && (
              <Field label="Lead ID">
                <Input
                  value={form.leadId}
                  readOnly
                  disabled
                  className="!bg-gray-50 dark:!bg-gray-800/50 cursor-not-allowed"
                />
              </Field>
            )}
            <Field label="Lead type">
              <SearchableSelect
                value={form.leadType}
                onChange={(v) => update("leadType", v)}
                options={leadTypeOptions}
                placeholder="Select lead type..."
                searchPlaceholder="Search type..."
              />
            </Field>
            <Field label="Lead name" required>
              <Input
                value={form.leadName}
                onChange={(e) => update("leadName", e.target.value)}
                placeholder="e.g. Ramesh Kumar"
              />
            </Field>
            <Field label="Company name">
              <Input
                value={form.companyName}
                onChange={(e) => update("companyName", e.target.value)}
                placeholder="e.g. Acme Corp"
              />
            </Field>
            <Field label="Designation">
              <Input
                value={form.designation}
                onChange={(e) => update("designation", e.target.value)}
                placeholder="e.g. Procurement Manager"
              />
            </Field>
            <Field label="Industry">
              <SearchableSelect
                value={form.industry}
                onChange={(v) => update("industry", v)}
                options={industryOptions}
                placeholder="Select industry..."
                searchPlaceholder="Search industry..."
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
            <Field label="Lead source">
              <SearchableSelect
                value={form.leadSource}
                onChange={(v) => update("leadSource", v)}
                options={leadSourceOptions}
                placeholder="Select source..."
                searchPlaceholder="Search source..."
                onAddNew={() => openQuickAdd("source")}
                addNewLabel="Add new source"
              />
            </Field>
            <Field label="Lead status">
              <SearchableSelect
                value={form.leadStatus}
                onChange={(v) => update("leadStatus", v)}
                options={leadStatusOptions}
                placeholder="Select status..."
                searchPlaceholder="Search status..."
                onAddNew={() => openQuickAdd("status")}
                addNewLabel="Add new status"
              />
            </Field>
            <Field label="Priority">
              <SearchableSelect
                value={form.priority}
                onChange={(v) => update("priority", v)}
                options={priorityOptions}
                placeholder="Select priority..."
                searchPlaceholder="Search priority..."
                onAddNew={() => openQuickAdd("priority")}
                addNewLabel="Add new priority"
              />
            </Field>
          </div>
        </Card>

        {/* B. Contact */}
        <Card
          title="Contact details"
          description="How to reach this lead and where they are located"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
            <Field label="Email">
              <Input
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="name@company.com"
              />
            </Field>
            <Field label="Primary phone">
              <Input
                type="tel"
                maxLength={10}
                value={form.primaryPhone}
                onChange={(e) => {
                  const digitsOnly = e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 10);
                  update("primaryPhone", digitsOnly);
                }}
              />
            </Field>
            <Field label="Alternate phone">
              <Input
                type="tel"
                maxLength={10}
                value={form.alternatePhone}
                onChange={(e) => {
                  const digitsOnly = e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 10);
                  update("alternatePhone", digitsOnly);
                }}
              />
            </Field>
            <Field label="Country">
              <SearchableSelect
                value={form.country}
                onChange={(v) => update("country", v)}
                options={countryOptions}
                placeholder="Select country..."
                searchPlaceholder="Search country..."
              />
            </Field>

            <div className="md:col-span-2">
              <Field label="Address">
                <Textarea
                  rows={2}
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                  placeholder="Street, area, landmark..."
                />
              </Field>
            </div>

            <Field label={regionLabels.state}>
              <Input
                value={form.state}
                onChange={(e) => update("state", e.target.value)}
                placeholder={`e.g. ${regionLabels.state}`}
              />
            </Field>
            <Field label="City">
              <Input
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
              />
            </Field>
            <Field label={regionLabels.postal}>
              <Input
                value={form.postalCode}
                onChange={(e) => update("postalCode", e.target.value)}
              />
            </Field>
          </div>
        </Card>

        {/* C. Sales */}
        <Card
          title="Sales assignment"
          description="Who owns this lead and what it's worth"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
            <Field label="Assigned salesperson" required>
              <SearchableSelect
                value={form.assignedSalespersonId}
                onChange={(v) => update("assignedSalespersonId", v)}
                options={salespersonOptions}
                placeholder="Select salesperson..."
                searchPlaceholder="Search salesperson..."
                loading={!options.salespersons?.length && !options.salespersons}
              />
            </Field>
            <Field label="Sales team">
              <SearchableSelect
                value={form.salesTeam}
                onChange={(v) => update("salesTeam", v)}
                options={salesTeamOptions}
                placeholder="Select team..."
                searchPlaceholder="Search team..."
              />
            </Field>
            <Field label="Expected value" hint="Defaults to 0 if left blank">
              <Input
                type="number"
                value={form.expectedValue}
                onChange={(e) => update("expectedValue", e.target.value)}
                placeholder="0"
              />
            </Field>
            <Field label="Expected closing date">
              <Input
                type="date"
                value={form.expectedClosingDate}
                onChange={(e) =>
                  update("expectedClosingDate", e.target.value)
                }
              />
            </Field>
          </div>

          <div className="mt-5">
            <Field label="Interested product / service">
              <div className="flex flex-wrap gap-2 mt-1">
                {(options.interested_products || []).map((p) => {
                  const selected = form.interestedProducts.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => toggleProduct(p)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                        selected
                          ? "bg-green-50 dark:bg-green-900/30 border-green-500 text-green-700 dark:text-green-300"
                          : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-green-300"
                      }`}
                    >
                      {selected && <span>✓</span>}
                      {p}
                    </button>
                  );
                })}
              </div>
            </Field>
          </div>

          <div className="mt-5">
            <Field label="Notes">
              <Textarea
                rows={3}
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Any additional context about this lead..."
              />
            </Field>
          </div>
        </Card>

        {/* D. Follow-up */}
        <Card
          title="Follow-up"
          description="When and how to reconnect with this lead"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
            <Field label="Next follow-up date">
              <DateInput
                value={form.nextFollowUpDate}
                onChange={(val) => update("nextFollowUpDate", val)}
                type="general"
                placeholder="dd/mm/yyyy"
                className="!bg-white dark:!bg-gray-800 !border-gray-200 dark:!border-gray-700 !rounded-lg !text-sm !px-3 !py-2"
              />
            </Field>
            <Field label="Next follow-up time">
              <TimeInput
                value={form.nextFollowUpTime}
                onChange={(e) => update("nextFollowUpTime", e.target.value)}
                className="!bg-white dark:!bg-gray-800 !border-gray-200 dark:!border-gray-700 !rounded-lg !text-sm !py-2"
              />
            </Field>
            <Field label="Follow-up type">
              <SearchableSelect
                value={form.followUpType}
                onChange={(v) => update("followUpType", v)}
                options={followUpTypeOptions}
                placeholder="Select follow-up type..."
                searchPlaceholder="Search type..."
              />
            </Field>
          </div>
          <div className="mt-5">
            <Field label="Follow-up notes">
              <Textarea
                rows={3}
                value={form.followUpNotes}
                onChange={(e) => update("followUpNotes", e.target.value)}
                placeholder="What should this follow-up accomplish?"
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
            onClick={handleSaveAndScheduleFollowUp}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-medium text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-full hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors disabled:opacity-50"
          >
            <CalendarClock size={13} /> Save & Schedule Follow-up
          </button>
          {!isEdit && (
            <button
              type="button"
              onClick={handleSaveAndAddAnother}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
            >
              <Plus size={13} /> Save & Add Another
            </button>
          )}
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
                <Save size={13} /> {isEdit ? "Save changes" : "Create lead"}
              </>
            )}
          </button>
        </div>
      </div>

      <AddNewInline
        open={quickAdd.open}
        title={
          quickAdd.type === "source"
            ? "Add Lead Source"
            : quickAdd.type === "status"
              ? "Add Lead Status"
              : "Add Lead Priority"
        }
        placeholder={
          quickAdd.type === "source"
            ? "e.g. Webinar"
            : quickAdd.type === "status"
              ? "e.g. Contacted"
              : "e.g. Urgent"
        }
        submitting={quickAdd.submitting}
        error={quickAdd.error}
        onCancel={closeQuickAdd}
        onSubmit={submitQuickAdd}
      />
    </div>
  );
};

export default AddLead;