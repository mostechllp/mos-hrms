// src/admin/pages/crm/AddOpportunity.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Save,
  CalendarClock,
  FileText,
  Upload,
  X,
  ChevronRight,
} from "lucide-react";
import { showToast } from "../../../components/common/Toast";
import SearchableSelect from "../../../components/common/SearchableSelect";
import DateInput from "../../components/common/DateInput";
import {
  fetchOpportunityFormOptions,
  fetchOpportunityById,
  createOpportunity,
  updateOpportunity,
  uploadOpportunityAttachmentsApi,
  clearCurrentOpportunity,
  fromOpportunityApi,
  createLinkedQuotationApi,
  scheduleLinkedActivityApi,
} from "../../store/slices/opportunitySlice";
import ActivityModal from "../../components/crm/ActivityModal";
import {
  fetchActivityEmployees,
  fetchLeadLookup,
  fetchCustomerLookup,
  fetchOpportunityLookup,
  toActivityApi,
} from "../../store/slices/activitySlice";

// ------------------------------------------------------------
// UI primitives (mirror AddLead / AddCustomer)
// ------------------------------------------------------------
const inputCls =
  "w-full px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition";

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

// ------------------------------------------------------------
// Initial form
// ------------------------------------------------------------
const emptyForm = () => ({
  name: "",
  customerId: "",
  contactPersonId: "",
  contactPerson: "",
  leadSource: "Website",
  productNames: [],
  description: "",

  estimatedValue: "",
  currency: "AED",
  stage: "New",
  probability: "20",
  expectedClose: "",
  assignedToId: "",
  salesTeam: "",
  priority: "Medium",

  competitor: "",
  requirements: "",
  decisionMaker: "",
  nextAction: "",
  notes: "",
});

// ------------------------------------------------------------
// Component
// ------------------------------------------------------------
const AddOpportunity = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { opportunityId } = useParams();
  const isEdit = Boolean(opportunityId);

  const {
    options,
    optionsLoading,
    optionsLoaded,
    currentOpportunity,
    currentOpportunityLoading,
    submitting,
  } = useSelector((s) => s.opportunities);

  const {
    employeesLookup = [],
    employeesLookupLoading = false,
    leadsLookup = [],
    leadsLookupLoading = false,
    customersLookup = [],
    customersLookupLoading = false,
    opportunitiesLookup = [],
    opportunitiesLookupLoading = false,
  } = useSelector((s) => s.activities);

  const [form, setForm] = useState(emptyForm());
  const [attachments, setAttachments] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [savedOpportunityId, setSavedOpportunityId] = useState(null);

  useEffect(() => {
    dispatch(fetchActivityEmployees());
    dispatch(fetchLeadLookup());
    dispatch(fetchCustomerLookup());
    dispatch(fetchOpportunityLookup());
  }, [dispatch]);

  useEffect(() => {
    if (!optionsLoaded) dispatch(fetchOpportunityFormOptions());
  }, [dispatch, optionsLoaded]);

  useEffect(() => {
    if (isEdit) dispatch(fetchOpportunityById(opportunityId));
    else {
      dispatch(clearCurrentOpportunity());
      setHydrated(false);
    }
    return () => {
      if (isEdit) dispatch(clearCurrentOpportunity());
    };
  }, [dispatch, isEdit, opportunityId]);

  useEffect(() => {
    if (!isEdit || !currentOpportunity || hydrated) return;
    const o = fromOpportunityApi(currentOpportunity);
    setForm({
      name: o.name || "",
      customerId: o.customerId ? String(o.customerId) : "",
      contactPersonId: o.contactPersonId ? String(o.contactPersonId) : "",
      contactPerson: o.contactPerson === "—" ? "" : o.contactPerson || "",
      leadSource: o.leadSource || "Website",
      productNames: o.productNames || [],
      description: o.description || "",
      estimatedValue: String(o.estimatedValue || ""),
      currency: o.currency || "AED",
      stage: o.stage || "New",
      probability: String(o.probability ?? ""),
      expectedClose: o.expectedClose || "",
      assignedToId: o.assignedToId ? String(o.assignedToId) : "",
      salesTeam: o.salesTeam || "",
      priority: o.priority || "Medium",
      competitor: o.competitor || "",
      requirements: o.requirements || "",
      decisionMaker: o.decisionMaker || "",
      nextAction: o.nextAction || "",
      notes: o.notes || "",
    });
    setHydrated(true);
  }, [isEdit, currentOpportunity, hydrated]);

  // ------------------------------------------------------------
  // Option arrays
  // ------------------------------------------------------------
  const customerOptions = useMemo(
    () =>
      (options.customers || []).map((c) => ({
        value: String(c.id),
        label: c.company_name || c.name || `Customer #${c.id}`,
      })),
    [options.customers],
  );

  const salespersonOptions = useMemo(
    () =>
      (options.salespersons || options.sales_people || []).map((s) => ({
        value: String(s.id),
        label: s.name || s.full_name || `Employee #${s.id}`,
      })),
    [options.salespersons, options.sales_people],
  );

  const salesTeamOptions = useMemo(
    () =>
      (options.sales_teams || []).map((t) =>
        typeof t === "string"
          ? { value: t, label: t }
          : {
              value: String(t.id ?? t.value ?? t),
              label: t.name || t.label || String(t),
            },
      ),
    [options.sales_teams],
  );

  const leadSourceOptions = useMemo(
    () =>
      (options.lead_sources || []).map((s) =>
        typeof s === "string"
          ? { value: s, label: s }
          : { value: s.value || s.name, label: s.label || s.name },
      ),
    [options.lead_sources],
  );

  const productOptions = useMemo(
    () =>
      (options.products || options.products_services || []).map((p) =>
        typeof p === "string"
          ? { value: p, label: p }
          : {
              value: p.name || p.product_name,
              label: p.name || p.product_name,
            },
      ),
    [options.products, options.products_services],
  );

  const stageOptions = useMemo(() => {
    const raw = options.stages || [];
    return raw.map((s) =>
      typeof s === "string"
        ? { value: s, label: s, probability: null }
        : {
            value: s.name || s.stage || s.value,
            label: s.name || s.stage || s.label,
            probability: s.default_probability ?? null,
          },
    );
  }, [options.stages]);

  const priorityOptions = useMemo(
    () =>
      (options.priorities || ["Low", "Medium", "High"]).map((p) =>
        typeof p === "string" ? { value: p, label: p } : p,
      ),
    [options.priorities],
  );

  const currencyOptions = useMemo(
    () =>
      (options.currencies || ["INR", "USD", "AED", "GBP"]).map((c) => ({
        value: c,
        label: c,
      })),
    [options.currencies],
  );

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const toggleProduct = (p) => {
    setForm((prev) => {
      const has = prev.productNames.includes(p.value);
      return {
        ...prev,
        productNames: has
          ? prev.productNames.filter((x) => x !== p.value)
          : [...prev.productNames, p.value],
      };
    });
  };

  const handleStageChange = (stageValue) => {
    const st = stageOptions.find((s) => s.value === stageValue);
    setForm((f) => ({
      ...f,
      stage: stageValue,
      probability:
        st?.probability !== null && st?.probability !== undefined
          ? String(st.probability)
          : f.probability,
    }));
  };

  const handleFile = (e) =>
    setAttachments((prev) => [...prev, ...Array.from(e.target.files || [])]);
  const removeAttachment = (i) =>
    setAttachments((prev) => prev.filter((_, idx) => idx !== i));

  const validate = () => {
    if (!form.name.trim()) {
      showToast("Opportunity name is required", "error");
      return false;
    }
    if (!form.customerId) {
      showToast("Please select a customer", "error");
      return false;
    }
    if (!form.assignedToId) {
      showToast("Please assign a salesperson", "error");
      return false;
    }
    if (form.productNames.length === 0) {
      showToast("Please select at least one product/service", "error");
      return false;
    }
    return true;
  };

  const saveOpportunity = async () => {
    if (isEdit) {
      const updated = await dispatch(
        updateOpportunity({
          id: opportunityId,
          data: form,
          files: attachments,
        }),
      ).unwrap();
      return updated?.id ?? opportunityId;
    }
    const created = await dispatch(
      createOpportunity({
        form,
        files: attachments,
      }),
    ).unwrap();
    return created?.id;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      const savedId = await saveOpportunity();
      showToast(
        isEdit ? "Opportunity updated" : "Opportunity created",
        "success",
      );
      navigate(`/admin/crm/opportunities`);
    } catch (err) {
      showToast(err || "Failed to save opportunity", "error");
    }
  };

  const handleSaveAndCreateQuotation = async () => {
    if (!validate()) return;
    try {
      const savedId = await saveOpportunity();
      const result = await dispatch(
        createLinkedQuotationApi({
          id: savedId,
        }),
      ).unwrap();
      showToast("Opportunity saved · Quotation created", "success");
      navigate(`/admin/crm/opportunities/${savedId}`);
    } catch (err) {
      showToast(err || "Failed to create quotation", "error");
    }
  };

  const handleSaveAndScheduleActivity = async () => {
    if (!validate()) return;
    try {
      const savedId = await saveOpportunity();
      setSavedOpportunityId(savedId);
      setScheduleModalOpen(true);
    } catch (err) {
      showToast(err || "Failed to save opportunity", "error");
    }
  };

  const handleScheduleSubmit = async (payload) => {
    try {
      const apiPayload = toActivityApi(payload);
      await dispatch(
        scheduleLinkedActivityApi({
          id: savedOpportunityId,
          ...apiPayload,
        }),
      ).unwrap();
      showToast("Opportunity saved · Activity scheduled", "success");
      setScheduleModalOpen(false);
      navigate(`/admin/crm/opportunities/${savedOpportunityId}`);
    } catch (err) {
      showToast(err || "Failed to schedule activity", "error");
    }
  };

  if (isEdit && currentOpportunityLoading && !hydrated) {
    return (
      <div className="w-full max-w-5xl mx-auto py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-hidden pb-24 px-2 md:px-4">
      <div className="mx-auto">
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
                to="/admin/crm/opportunities"
                className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
              >
                Opportunities
              </Link>
              <ChevronRight size={11} className="text-gray-400" />
              <span className="text-gray-700 dark:text-gray-300 font-medium truncate">
                {isEdit ? form.name || "Edit" : "New"}
              </span>
            </nav>
            <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent">
              {isEdit ? "Edit opportunity" : "New opportunity"}
            </h2>
            <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
              {isEdit
                ? "Update this opportunity's details, stage, and follow-up plan"
                : `Create a new sales opportunity${options.next_opportunity_id ? ` · Next ID: ${options.next_opportunity_id}` : ""}`}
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
          {/* ── Basic Information ── */}
          <Card
            title="Basic information"
            description="What this opportunity is and who it belongs to"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
              <Field label="Opportunity name" required>
                <Input
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="e.g. ABC Traders HRMS Rollout"
                />
              </Field>

              <SearchableSelect
                label="Customer"
                required
                value={form.customerId}
                onChange={(v) => {
                  update("customerId", v);
                  const c = (options.customers || []).find(
                    (x) => String(x.id) === String(v),
                  );
                  if (c) update("contactPerson", c.contact_person_name || "");
                }}
                options={customerOptions}
                loading={optionsLoading}
                placeholder="Select customer..."
                searchPlaceholder="Search customers..."
                emptyMessage="No customers found"
              />

              <Field label="Contact person">
                <Input
                  value={form.contactPerson}
                  onChange={(e) => update("contactPerson", e.target.value)}
                  placeholder="Contact person name"
                />
              </Field>

              <SearchableSelect
                label="Lead source"
                value={form.leadSource}
                onChange={(v) => update("leadSource", v)}
                options={leadSourceOptions}
                loading={optionsLoading}
                placeholder="Select lead source..."
                searchPlaceholder="Search lead sources..."
                emptyMessage="No lead sources found"
              />
            </div>

            <div className="mt-5">
              <Field label="Products / services" required>
                <div className="flex flex-wrap gap-2 mt-1">
                  {productOptions.map((p) => {
                    const selected = form.productNames.includes(p.value);
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => toggleProduct(p)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                          selected
                            ? "bg-green-50 dark:bg-green-900/30 border-green-500 text-green-700 dark:text-green-300"
                            : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-green-300"
                        }`}
                      >
                        {selected && <span>✓</span>}
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </Field>
            </div>

            <div className="mt-5">
              <Field label="Description">
                <Textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  placeholder="What is this opportunity about?"
                />
              </Field>
            </div>
          </Card>

          {/* ── Sales Information ── */}
          <Card
            title="Sales information"
            description="Value, stage, ownership, and expected timeline"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
              <Field label="Estimated value">
                <Input
                  type="number"
                  value={form.estimatedValue}
                  onChange={(e) => update("estimatedValue", e.target.value)}
                  placeholder="0"
                />
              </Field>

              <SearchableSelect
                label="Currency"
                value={form.currency}
                onChange={(v) => update("currency", v)}
                options={currencyOptions}
                placeholder="Select currency..."
                searchPlaceholder="Search currencies..."
                emptyMessage="No currencies found"
              />

              <SearchableSelect
                label="Stage"
                value={form.stage}
                onChange={handleStageChange}
                options={stageOptions.map(({ value, label }) => ({
                  value,
                  label,
                }))}
                placeholder="Select stage..."
                searchPlaceholder="Search stages..."
                emptyMessage="No stages found"
              />

              <Field label="Probability (%)">
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={form.probability}
                  onChange={(e) => update("probability", e.target.value)}
                />
              </Field>

              <Field label="Expected closing date">
                <DateInput
                  value={form.expectedClose}
                  onChange={(v) => update("expectedClose", v)}
                  placeholder="dd/mm/yyyy"
                  disablePast={!isEdit}
                  className="!bg-white dark:!bg-gray-800 !border-gray-200 dark:!border-gray-700 !rounded-lg !text-sm !px-3 !py-2"
                />
              </Field>

              <SearchableSelect
                label="Assigned salesperson"
                required
                value={form.assignedToId}
                onChange={(v) => update("assignedToId", v)}
                options={salespersonOptions}
                loading={optionsLoading}
                placeholder="Select salesperson..."
                searchPlaceholder="Search employees..."
                emptyMessage="No employees found"
              />

              <SearchableSelect
                label="Sales team"
                value={form.salesTeam}
                onChange={(v) => update("salesTeam", v)}
                options={salesTeamOptions}
                loading={optionsLoading}
                placeholder="Select team..."
                searchPlaceholder="Search teams..."
                emptyMessage="No teams found"
              />

              <SearchableSelect
                label="Priority"
                value={form.priority}
                onChange={(v) => update("priority", v)}
                options={priorityOptions}
                placeholder="Select priority..."
                searchPlaceholder="Search priorities..."
                emptyMessage="No priorities found"
              />
            </div>
          </Card>

          {/* ── Additional Information ── */}
          <Card
            title="Additional information"
            description="Competitive context, requirements, next steps, and files"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
              <Field label="Competitor">
                <Input
                  value={form.competitor}
                  onChange={(e) => update("competitor", e.target.value)}
                  placeholder="e.g. Oracle, SAP"
                />
              </Field>
              <Field label="Decision maker">
                <Input
                  value={form.decisionMaker}
                  onChange={(e) => update("decisionMaker", e.target.value)}
                  placeholder="e.g. CTO, CFO"
                />
              </Field>
            </div>

            <div className="mt-5">
              <Field label="Customer requirements">
                <Textarea
                  rows={3}
                  value={form.requirements}
                  onChange={(e) => update("requirements", e.target.value)}
                  placeholder="What does the customer need?"
                />
              </Field>
            </div>

            <div className="mt-5">
              <Field label="Next action">
                <Input
                  value={form.nextAction}
                  onChange={(e) => update("nextAction", e.target.value)}
                  placeholder="e.g. Send proposal by Friday"
                />
              </Field>
            </div>

            <div className="mt-5">
              <Field label="Notes">
                <Textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  placeholder="Any internal notes..."
                />
              </Field>
            </div>

            <div className="mt-5">
              <Field label="Attachments">
                <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:border-green-400 hover:bg-green-50/50 dark:hover:bg-green-900/10 transition-colors">
                  <Upload size={16} className="text-gray-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Click to upload files
                  </span>
                  <input
                    type="file"
                    multiple
                    onChange={handleFile}
                    className="hidden"
                  />
                </label>
                {attachments.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {attachments.map((f, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between px-3 py-2 bg-gray-50 dark:bg-gray-900/40 rounded-lg border border-gray-100 dark:border-gray-700"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText
                            size={14}
                            className="text-gray-400 flex-shrink-0"
                          />
                          <span className="text-xs text-gray-700 dark:text-gray-300 truncate">
                            {f.name}
                          </span>
                          <span className="text-[10px] text-gray-400 flex-shrink-0">
                            ({Math.round(f.size / 1024)} KB)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(i)}
                          className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
              onClick={handleSaveAndCreateQuotation}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-medium text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-full hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors disabled:opacity-50"
            >
              <FileText size={13} /> Save & Create Quotation
            </button>

            <button
              type="button"
              onClick={handleSaveAndScheduleActivity}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-medium text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-full hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors disabled:opacity-50"
            >
              <CalendarClock size={13} /> Save & Schedule Activity
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Save size={13} />{" "}
              {isEdit ? "Save changes" : "Create opportunity"}
            </button>
          </div>
        </div>

        <ActivityModal
          isOpen={scheduleModalOpen}
          onClose={() => setScheduleModalOpen(false)}
          activity={null}
          prefillRelated={
            savedOpportunityId
              ? {
                  relatedToType: "Opportunity",
                  relatedToId: savedOpportunityId,
                }
              : null
          }
          prefillDate={null}
          onSubmit={(payload) => handleScheduleSubmit(payload)}
          submitting={submitting}
          employees={employeesLookup}
          employeesLoading={employeesLookupLoading}
          leads={leadsLookup}
          leadsLoading={leadsLookupLoading}
          customers={customersLookup}
          customersLoading={customersLookupLoading}
          opportunities={opportunitiesLookup}
          opportunitiesLoading={opportunitiesLookupLoading}
        />
      </div>
    </div>
  );
};

export default AddOpportunity;