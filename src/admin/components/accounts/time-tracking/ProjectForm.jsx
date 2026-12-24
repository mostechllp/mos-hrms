// src/admin/pages/accounts/ProjectForm.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams, useLocation, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  addProject,
  updateProject,
  fetchProjectById,
  fetchProjectFormOptions,
} from "../../../store/slices/accounts/projectsSlice";
import {
  X,
  Plus,
  Trash2,
  Info,
  ChevronRight,
  Sparkles,
  Loader2,
  UserPlus,
} from "lucide-react";
import { inputCls } from "../ui";
import SearchableSelect from "../../../../components/common/SearchableSelect";
import { showToast } from "../../../../components/common/Toast";

/* ---------- primitives ---------- */

const Field = ({ label, required, hint, children, className = "" }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-300">
      {label}
      {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);

const Card = ({ title, description, action, children, className = "" }) => (
  <section
    className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-soft ${className}`}
  >
    {(title || description || action) && (
      <div className="px-5 sm:px-6 pt-5 pb-1 flex items-start justify-between gap-3">
        <div>
          {title && (
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 tracking-tight">
              {title}
            </h2>
          )}
          {description && (
            <p className="text-xs text-gray-500 mt-0.5">{description}</p>
          )}
        </div>
        {action}
      </div>
    )}
    <div className="px-5 sm:px-6 py-5">{children}</div>
  </section>
);

const CurrencyInput = ({ value, onChange, currency = "" }) => (
  <div className="flex">
    <span className="inline-flex items-center px-3 text-xs font-medium text-gray-500 bg-gray-50 dark:bg-gray-700/50 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg">
      {currency}
    </span>
    <input
      type="number"
      step="0.01"
      min="0"
      value={value}
      onChange={onChange}
      className="flex-1 min-w-0 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition tabular-nums"
    />
  </div>
);

/* ---------- page ---------- */

const ProjectForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { id } = useParams();

  const routeBase = location.pathname.startsWith("/employee")
    ? "/employee"
    : "/admin";
  const projectsListPath = `${routeBase}/accounts/time-tracking/projects`;

  const { projects, selectedProject, formOptions, loading, optionsLoading } =
    useSelector((state) => state.accountProjects);

  const existingProject =
    (selectedProject && String(selectedProject.id) === String(id)
      ? selectedProject
      : null) || projects.find((p) => String(p.id) === String(id));

      const defaultCurrency =
  useSelector((s) => s.settings?.regional?.currency) || "AED";

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState("");

  /* ---- newly-created customer coming back from its form ---- */
  const [createdCustomers, setCreatedCustomers] = useState([]);
  const pendingCustomerRef = useRef(null);

  const [formData, setFormData] = useState({
    projectName: "",
    projectCode: "",
    customerId: "",
    customerName: "",
    billingMethod: "",
    ratePerHour: "",
    currency: defaultCurrency,
    description: "",
    budget: { costBudget: "", revenueBudget: "", hoursBudget: "" },
    users: [],
    tasks: [
      { id: `tmp-${Date.now()}`, name: "", description: "", billable: true },
    ],
    watchlist: true,
  });

  useEffect(() => {
    if (!formOptions.loaded) {
      dispatch(fetchProjectFormOptions());
    }
  }, [dispatch, formOptions.loaded]);

  useEffect(() => {
    if (id) {
      dispatch(fetchProjectById(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (existingProject && id) {
      setFormData({
        projectName: existingProject.projectName || "",
        projectCode: existingProject.projectCode || "",
        customerId: existingProject.customerId ?? "",
        customerName: existingProject.customerName || "",
        billingMethod: existingProject.billingMethod || "",
        ratePerHour: existingProject.ratePerHour ?? "",
        currency: existingProject.currency || defaultCurrency,
        description: existingProject.description || "",
        budget: {
          costBudget: existingProject.budget?.costBudget ?? "",
          revenueBudget: existingProject.budget?.revenueBudget ?? "",
          hoursBudget: existingProject.budget?.hoursBudget ?? "",
        },
        users: existingProject.users || [],
        tasks:
          existingProject.tasks?.length > 0
            ? existingProject.tasks
            : [
                {
                  id: `tmp-${Date.now()}`,
                  name: "",
                  description: "",
                  billable: true,
                },
              ],
        watchlist: Boolean(existingProject.watchlist),
      });
    }
  }, [existingProject, id]);

  /* ---- capture createdCustomer from nav state ---- */
  useEffect(() => {
    const created = location.state?.createdCustomer;
    if (created) pendingCustomerRef.current = created;
  }, [location.state?.createdCustomer]);

  /* ---- apply created customer once options are loaded ---- */
  useEffect(() => {
    const created = pendingCustomerRef.current;
    if (!created) return;
    if (!formOptions.loaded) return;

    const value = created.id ?? created.value ?? created.customer?.id;
    const label =
      created.displayName ??
      created.display_name ??
      created.name ??
      created.customerName ??
      created.customer?.display_name ??
      "";

    if (value == null) {
      pendingCustomerRef.current = null;
      return;
    }

    setCreatedCustomers((prev) => {
      const exists = prev.some((c) => String(c.value) === String(value));
      return exists ? prev : [...prev, { value, label: label || String(value) }];
    });

    setFormData((prev) => ({
      ...prev,
      customerId: value,
      customerName: label || String(value),
      currency:
        created.baseCurrency ??
        created.currency ??
        created.base_currency ??
        prev.currency,
    }));

    pendingCustomerRef.current = null;
    navigate(location.pathname + location.search, {
      replace: true,
      state: {},
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formOptions.loaded, location.pathname, location.search]);

  const setField = (key, value) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const handleCustomerChange = (val) => {
    const found = customerOptions.find((c) => String(c.value) === String(val));
    setFormData((prev) => ({
      ...prev,
      customerId: found ? found.value : val,
      customerName: found ? found.label : prev.customerName,
      currency: found?.currency || prev.currency,
    }));
  };

  const handleCreateCustomer = () => {
    navigate("/admin/accounts/sales/customers/new", {
      state: { returnTo: location.pathname + location.search },
    });
  };

  const handleBudgetChange = (key, value) =>
    setFormData((prev) => ({
      ...prev,
      budget: { ...prev.budget, [key]: value },
    }));

  const handleAddUser = () => {
    if (!selectedUserId) return;
    const found = formOptions.users.find(
      (u) => String(u.value) === String(selectedUserId),
    );
    if (!found) return;
    const alreadyAdded = formData.users.some(
      (u) =>
        String(u.userId ?? u.id) === String(found.value) ||
        (u.email && u.email === found.email),
    );
    if (alreadyAdded) {
      showToast("User is already added to this project", "info");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      users: [
        ...prev.users,
        {
          id: found.value,
          userId: found.value,
          name: found.name,
          email: found.email,
          role: found.role || "Staff",
        },
      ],
    }));
    setSelectedUserId("");
  };

  const removeUser = (idx) =>
    setFormData((prev) => ({
      ...prev,
      users: prev.users.filter((_, i) => i !== idx),
    }));

  const handleTaskChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t, i) =>
        i === index ? { ...t, [field]: value } : t,
      ),
    }));
  };

  const addTask = () =>
    setFormData((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          id: `tmp-${Date.now()}`,
          name: "",
          description: "",
          billable: true,
        },
      ],
    }));

  const removeTask = (index) =>
    setFormData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((_, i) => i !== index),
    }));

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!formData.projectName.trim()) {
      setSubmitError("Project name is required.");
      return;
    }
    if (!formData.customerId && !formData.customerName) {
      setSubmitError("Please select a customer.");
      return;
    }
    if (!formData.billingMethod) {
      setSubmitError("Please select a billing method.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      if (id) {
        await dispatch(updateProject({ id, ...formData })).unwrap();
        showToast("Project updated successfully", "success");
      } else {
        await dispatch(addProject(formData)).unwrap();
        showToast("Project created successfully", "success");
      }
      navigate(projectsListPath);
    } catch (err) {
      const msg =
        typeof err === "string" ? err : err?.message || "Something went wrong.";
      setSubmitError(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const title = id ? "Edit project" : "New project";

  /* ---------- option lists for SearchableSelect ---------- */

  // Customers — base from API + any newly-created one
  const customerOptions = useMemo(() => {
    const base = (formOptions.customers || []).map((c) => ({
      value: String(c.value),
      label: c.label ?? String(c.value),
      currency: c.currency,
    }));

    const seen = new Set(base.map((c) => String(c.value)));
    const extras = createdCustomers
      .filter((c) => c && c.value != null && !seen.has(String(c.value)))
      .map((c) => ({
        value: String(c.value),
        label: c.label ?? String(c.value),
      }));

    const all = [...base, ...extras];

    // Fallback: keep the currently-selected customer selectable if options
    // haven't arrived yet.
    if (all.length === 0 && formData.customerName) {
      return [
        {
          value: String(formData.customerId || formData.customerName),
          label: formData.customerName,
        },
      ];
    }
    return all;
  }, [
    formOptions.customers,
    createdCustomers,
    formData.customerId,
    formData.customerName,
  ]);

  // Billing methods — keep API list when available, fallback to defaults
  const billingOptions = useMemo(() => {
    const api = formOptions.billingMethods || [];
    const raw =
      api.length > 0
        ? api
        : [
            {
              value: "Hourly Rate Per Project",
              label: "Hourly rate per project",
            },
            { value: "Fixed Cost", label: "Fixed cost" },
            { value: "Hourly Rate Per Task", label: "Hourly rate per task" },
            { value: "Hourly Rate Per Staff", label: "Hourly rate per staff" },
          ];
    return raw.map((opt) =>
      typeof opt === "string"
        ? { value: opt, label: opt }
        : {
            value: String(opt.value),
            label: opt.label ?? String(opt.value),
          },
    );
  }, [formOptions.billingMethods]);

  // Users — SearchableSelect list; exclude already-assigned ones
  const assignableUserOptions = useMemo(() => {
    const assigned = new Set(
      formData.users.map((u) => String(u.userId ?? u.id)),
    );
    return (formOptions.users || [])
      .filter((u) => !assigned.has(String(u.value)))
      .map((u) => ({
        value: String(u.value),
        label: u.email ? `${u.name} (${u.email})` : u.name,
      }));
  }, [formOptions.users, formData.users]);

  return (
    <div className="w-full overflow-x-hidden pb-24">
      {/* ---- Header ---- */}
      <div className="flex flex-wrap justify-between items-start mb-4 md:mb-6 gap-3">
        <div className="min-w-0">
          <nav className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-1.5 flex-wrap">
            <Link
              to={`${routeBase}/dashboard`}
              className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Home
            </Link>
            <ChevronRight size={11} className="text-gray-400" />
            <Link
              to={projectsListPath}
              className="hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Projects
            </Link>
            <ChevronRight size={11} className="text-gray-400" />
            <span className="text-gray-700 dark:text-gray-300 font-medium truncate">
              {id ? existingProject?.projectName || "Edit" : "New"}
            </span>
          </nav>
          <h2 className="text-lg md:text-2xl font-bold gradient-heading bg-clip-text text-transparent flex items-center gap-2">
            {title}
            {(loading || optionsLoading) && (
              <Loader2 size={16} className="animate-spin text-green-500" />
            )}
          </h2>
          <p className="text-xs md:text-[13px] text-gray-500 mt-0.5">
            {id
              ? "Update project details, budget, and tasks"
              : "Create a project to track time and bill clients"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(projectsListPath)}
          className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors shrink-0"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* ---- Error banner ---- */}
        {submitError && (
          <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/40 text-xs md:text-[12.5px] text-red-700 dark:text-red-300">
            <Info size={14} className="mt-0.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* ---- Basic details ---- */}
        <Card
          title="Basic details"
          description="The essentials that identify this project"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
            <Field label="Project name" required>
              <input
                type="text"
                className={inputCls}
                value={formData.projectName}
                onChange={(e) => setField("projectName", e.target.value)}
              />
            </Field>
            <Field label="Project code">
              <input
                type="text"
                className={inputCls}
                value={formData.projectCode}
                onChange={(e) => setField("projectCode", e.target.value)}
              />
            </Field>

            <Field label="Customer" required>
              <div className="flex gap-2">
                <div className="flex-1">
                  <SearchableSelect
                    value={formData.customerId || ""}
                    onChange={handleCustomerChange}
                    options={customerOptions}
                    placeholder={
                      optionsLoading ? "Loading customers…" : "Select customer…"
                    }
                    loading={optionsLoading}
                    searchPlaceholder="Search customers…"
                    emptyMessage="No customers found"
                    clearable={false}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleCreateCustomer}
                  title="Create new customer"
                  aria-label="Create new customer"
                  className="inline-flex items-center justify-center px-3 py-2 text-xs md:text-sm font-medium text-white bg-green-500 hover:bg-green-600 border border-green-500 rounded-full shadow-sm hover:shadow transition-colors shrink-0"
                >
                  <UserPlus size={14} />
                </button>
              </div>
            </Field>

            <Field label="Billing method" required>
              <SearchableSelect
                value={formData.billingMethod}
                onChange={(v) => setField("billingMethod", v)}
                options={billingOptions}
                placeholder="Select method…"
                searchPlaceholder="Search billing methods…"
                emptyMessage="No methods available"
                clearable={false}
              />
            </Field>

            {formData.billingMethod &&
              !formData.billingMethod.toLowerCase().includes("fixed") && (
                <Field label="Rate per hour">
                  <CurrencyInput
                    currency={formData.currency}
                    value={formData.ratePerHour}
                    onChange={(e) => setField("ratePerHour", e.target.value)}
                  />
                </Field>
              )}

            <Field label="Description" className="md:col-span-2">
              <textarea
                rows={3}
                className={inputCls}
                placeholder="Max. 2000 characters"
                value={formData.description}
                onChange={(e) => setField("description", e.target.value)}
              />
            </Field>
          </div>
        </Card>

        {/* ---- Budget ---- */}
        <Card
          title="Budget"
          description="Cost and revenue guardrails for this project"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-5 gap-y-4">
            <Field label="Cost budget">
              <CurrencyInput
                currency={formData.currency}
                value={formData.budget.costBudget}
                onChange={(e) =>
                  handleBudgetChange("costBudget", e.target.value)
                }
              />
            </Field>
            <Field label="Revenue budget">
              <CurrencyInput
                currency={formData.currency}
                value={formData.budget.revenueBudget}
                onChange={(e) =>
                  handleBudgetChange("revenueBudget", e.target.value)
                }
              />
            </Field>
            <Field label="Hours budget">
              <input
                type="number"
                step="0.5"
                min="0"
                placeholder="e.g. 120"
                className={inputCls}
                value={formData.budget.hoursBudget}
                onChange={(e) =>
                  handleBudgetChange("hoursBudget", e.target.value)
                }
              />
            </Field>
          </div>
        </Card>

        {/* ---- Users ---- */}
        <Card title="Users" description="Who can log time against this project">
          <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
            <table className="w-full border-collapse text-xs md:text-[12.5px]">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-y border-gray-200 dark:border-gray-700">
                  <th className="text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2 md:py-2.5 px-3 w-12">
                    #
                  </th>
                  <th className="text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2 md:py-2.5 px-3">
                    Name
                  </th>
                  <th className="text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2 md:py-2.5 px-3">
                    Email
                  </th>
                  <th className="text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2 md:py-2.5 px-3">
                    Role
                  </th>
                  <th className="w-10 py-2 md:py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {formData.users?.length ? (
                  formData.users.map((user, idx) => (
                    <tr key={user.id ?? idx} className="group">
                      <td className="py-3 px-3 text-gray-400 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3 text-gray-900 dark:text-gray-100 font-medium">
                        {user.name}
                      </td>
                      <td className="py-3 px-3 text-gray-500 dark:text-gray-400">
                        {user.email}
                      </td>
                      <td className="py-3 px-3 text-gray-500 dark:text-gray-400">
                        {user.role || "Staff"}
                      </td>
                      <td className="py-3 text-center">
                        <button
                          type="button"
                          onClick={() => removeUser(idx)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                          title="Remove user"
                          aria-label="Remove user"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 text-center text-xs text-gray-400"
                    >
                      No users assigned yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-col sm:flex-row sm:items-end gap-2">
            <div className="w-full sm:max-w-xs">
              <SearchableSelect
                value={selectedUserId}
                onChange={(v) => setSelectedUserId(v)}
                options={assignableUserOptions}
                placeholder="Select user to add…"
                searchPlaceholder="Search users by name or email…"
                emptyMessage="No users available to add"
                clearable
              />
            </div>
            <button
              type="button"
              onClick={handleAddUser}
              disabled={!selectedUserId}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50 self-start sm:self-auto"
            >
              <Plus size={13} /> Add user
            </button>
          </div>
        </Card>

        {/* ---- Project tasks ---- */}
        <Card
          title="Project tasks"
          description="Break down work into trackable tasks"
        >
          <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
            <table className="w-full min-w-[700px] border-collapse text-xs md:text-[12.5px]">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-y border-gray-200 dark:border-gray-700">
                  <th className="text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2 md:py-2.5 px-3 w-12">
                    #
                  </th>
                  <th className="text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2 md:py-2.5 px-3">
                    Task name
                  </th>
                  <th className="text-left text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2 md:py-2.5 px-3">
                    Description
                  </th>
                  <th className="text-center text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 py-2 md:py-2.5 px-3 w-24">
                    Billable
                  </th>
                  <th className="w-10 py-2 md:py-2.5" />
                </tr>
              </thead>
              <tbody>
                {formData.tasks.map((task, idx) => (
                  <tr
                    key={task.id}
                    className="align-top group border-b border-gray-200 dark:border-gray-700"
                  >
                    <td className="py-3 px-3 text-gray-400 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-3">
                      <input
                        type="text"
                        placeholder="Task name"
                        className="w-full px-2 py-1.5 text-xs md:text-[12.5px] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-400 transition"
                        value={task.name}
                        onChange={(e) =>
                          handleTaskChange(idx, "name", e.target.value)
                        }
                      />
                    </td>
                    <td className="py-3 px-3">
                      <input
                        type="text"
                        placeholder="Description"
                        className="w-full px-2 py-1.5 text-xs md:text-[12.5px] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-400 transition"
                        value={task.description}
                        onChange={(e) =>
                          handleTaskChange(idx, "description", e.target.value)
                        }
                      />
                    </td>
                    <td className="py-3 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={task.billable}
                        onChange={(e) =>
                          handleTaskChange(idx, "billable", e.target.checked)
                        }
                        className="rounded border-gray-300 dark:border-gray-600 text-green-500 focus:ring-green-400"
                      />
                    </td>
                    <td className="py-3 text-center">
                      <button
                        type="button"
                        onClick={() => removeTask(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                        title="Remove task"
                        aria-label="Remove task"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pt-3">
            <button
              type="button"
              onClick={addTask}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <Plus size={13} /> Add task
            </button>
          </div>
        </Card>

        {/* ---- Watchlist ---- */}
        <Card>
          <label className="inline-flex items-center gap-2 text-xs md:text-[12.5px] text-gray-700 dark:text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.watchlist}
              onChange={(e) => setField("watchlist", e.target.checked)}
              className="rounded border-gray-300 dark:border-gray-600 text-green-500 focus:ring-green-400"
            />
            Add to dashboard watchlist
          </label>
        </Card>

        {/* ---- Sticky footer ---- */}
        <div className="sticky bottom-0 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-gradient-to-t from-gray-50 dark:from-gray-900 via-gray-50/95 dark:via-gray-900/95 to-transparent">
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => navigate(projectsListPath)}
              className="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 text-xs md:text-sm font-semibold text-white bg-green-500 hover:bg-green-600 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-50"
            >
              {isSubmitting
                ? "Saving…"
                : id
                  ? "Save changes"
                  : "Create project"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProjectForm;