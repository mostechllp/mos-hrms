// src/store/slices/subscriptionSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

/* ============================================================
   STATIC DATA
   ============================================================ */

const STATIC_PLANS = [
  {
    id: "p1",
    name: "Basic",
    code: "BASIC",
    description: "For small teams getting started.",
    price: 999,
    currency: "INR",
    interval: "Monthly",
    billingCycle: "Monthly",
    status: "Active",
    trialDays: 0,
    features: ["Up to 25 employees"],
    subscriberCount: 12,
  },
  {
    id: "p2",
    name: "Pro",
    code: "PRO",
    description: "For growing businesses.",
    price: 2499,
    currency: "INR",
    interval: "Monthly",
    billingCycle: "Monthly",
    status: "Active",
    trialDays: 0,
    features: ["Up to 100 employees"],
    subscriberCount: 8,
  },
  {
    id: "p3",
    name: "Enterprise",
    code: "ENT",
    description: "For large organisations.",
    price: 4999,
    currency: "INR",
    interval: "Monthly",
    billingCycle: "Monthly",
    status: "Active",
    trialDays: 0,
    features: ["Up to 500 employees"],
    subscriberCount: 4,
  },
  {
    id: "p4",
    name: "Yearly Pro",
    code: "YPRO",
    description: "Annual Pro plan.",
    price: 24990,
    currency: "INR",
    interval: "Yearly",
    billingCycle: "Yearly",
    status: "Active",
    trialDays: 0,
    features: ["Up to 100 employees", "Priority support"],
    subscriberCount: 3,
  },
  {
    id: "p5",
    name: "Monthly Basic",
    code: "MBASIC",
    description: "Monthly Basic plan.",
    price: 999,
    currency: "INR",
    interval: "Monthly",
    billingCycle: "Monthly",
    status: "Active",
    trialDays: 0,
    features: ["Up to 25 employees"],
    subscriberCount: 2,
  },
  {
    id: "p6",
    name: "Monthly Pro",
    code: "MPRO",
    description: "Monthly Pro plan.",
    price: 2499,
    currency: "INR",
    interval: "Monthly",
    billingCycle: "Monthly",
    status: "Active",
    trialDays: 0,
    features: ["Up to 100 employees"],
    subscriberCount: 1,
  },
];

const STATIC_SUBSCRIBERS = [
  {
    id: "c1",
    customer: "Acme Traders",
    email: "billing@acmetraders.com",
    plan: "Yearly Pro",
    status: "Expiring",
    startedAt: "2027-01-06",
    nextBillingAt: "2027-01-05",
    validUntil: "2027-01-05",
    mrr: 24990,
  },
  {
    id: "c2",
    customer: "Nila Clinic",
    email: "accounts@nilaclinic.com",
    plan: "Monthly Basic",
    status: "Expiring",
    startedAt: "2026-12-09",
    nextBillingAt: "2027-01-09",
    validUntil: "2027-01-09",
    mrr: 999,
  },
  {
    id: "c3",
    customer: "Orbit Schools",
    email: "finance@orbitschools.com",
    plan: "Yearly Pro",
    status: "Active",
    startedAt: "2026-08-14",
    nextBillingAt: "2027-08-14",
    validUntil: "2027-08-14",
    mrr: 24990,
  },
  {
    id: "c4",
    customer: "Hill View Stay",
    email: "admin@hillviewstay.com",
    plan: "Monthly Basic",
    status: "Expired",
    startedAt: "2026-11-02",
    nextBillingAt: "2026-12-02",
    validUntil: "2026-12-02",
    mrr: 0,
  },
  {
    id: "c5",
    customer: "Coastline Foods",
    email: "billing@coastlinefoods.com",
    plan: "Monthly Pro",
    status: "Active",
    startedAt: "2026-12-18",
    nextBillingAt: "2027-01-18",
    validUntil: "2027-01-18",
    mrr: 2499,
  },
];

const STATIC_PAYMENTS = [
  {
    id: "pay1",
    client: "Nila Clinic",
    amount: 999,
    upiRef: "436512908871",
    submittedAt: "2026-12-30",
    status: "Pending",
    remarks: "",
    screenshot:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=80",
  },
  {
    id: "pay2",
    client: "Acme Traders",
    amount: 24990,
    upiRef: "436498120034",
    submittedAt: "2026-12-30",
    status: "Pending",
    remarks: "",
    screenshot:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80",
  },
  {
    id: "pay3",
    client: "Orbit Schools",
    amount: 24990,
    upiRef: "436201775520",
    submittedAt: "2026-12-28",
    status: "Approved",
    remarks: "Verified",
    screenshot:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1200&q=80",
  },
  {
    id: "pay4",
    client: "Hill View Stay",
    amount: 999,
    upiRef: "435900118264",
    submittedAt: "2026-12-27",
    status: "Rejected",
    remarks: "Amount not received",
    screenshot:
      "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=1200&q=80",
  },
];

const STATIC_RENEWALS = [
  {
    id: "h1",
    date: "2026-12-28",
    client: "Orbit Schools",
    plan: "Yearly Pro",
    amount: 24990,
    validPeriod: "Aug 26 – Aug 27",
    decision: "Approved",
    reviewedBy: "Admin",
    remarks: "Verified",
  },
  {
    id: "h2",
    date: "2026-12-27",
    client: "Hill View Stay",
    plan: "Monthly Basic",
    amount: 999,
    validPeriod: "—",
    decision: "Rejected",
    reviewedBy: "Admin",
    remarks: "Amount not received",
  },
  {
    id: "h3",
    date: "2026-12-09",
    client: "Nila Clinic",
    plan: "Monthly Basic",
    amount: 999,
    validPeriod: "09 Dec – 09 Jan",
    decision: "Approved",
    reviewedBy: "Finance",
    remarks: "Verified",
  },
  {
    id: "h4",
    date: "2026-12-18",
    client: "Coastline Foods",
    plan: "Monthly Pro",
    amount: 2499,
    validPeriod: "18 Dec – 18 Jan",
    decision: "Approved",
    reviewedBy: "Finance",
    remarks: "Verified",
  },
];

const STATIC_SETTINGS = {
  upiId: "yourname@bank",
  payeeName: "[YOUR BUSINESS NAME]",
  graceDays: 7,
  remindDays: "30, 7, 1",
  rules: {
    blockLogin: true,
    keepAdminBilling: true,
    readOnlyData: true,
    disablePayroll: false,
  },
};

/* ============================================================
   ASYNC THUNKS (simulated — resolve instantly with static data)
   ============================================================ */

export const fetchSubscriptions = createAsyncThunk(
  "subscriptions/fetchSubscriptions",
  async (_, { getState }) => {
    // static: no network call. Return current state if already hydrated.
    const { subscriptions } = getState();
    if (subscriptions?.plans?.length && subscriptions?.subscribers?.length) {
      return {
        plans: subscriptions.plans,
        subscribers: subscriptions.subscribers,
        payments: subscriptions.payments,
        renewals: subscriptions.renewals,
        settings: subscriptions.settings,
      };
    }
    return {
      plans: STATIC_PLANS,
      subscribers: STATIC_SUBSCRIBERS,
      payments: STATIC_PAYMENTS,
      renewals: STATIC_RENEWALS,
      settings: STATIC_SETTINGS,
    };
  }
);

export const fetchSubscriptionOptions = createAsyncThunk(
  "subscriptions/fetchSubscriptionOptions",
  async () => ({
    statuses: ["Active", "Expiring", "Expired", "Suspended"],
    decisions: ["Approved", "Rejected"],
    intervals: ["Monthly", "Yearly"],
  })
);

export const savePlan = createAsyncThunk(
  "subscriptions/savePlan",
  async (plan) => plan
);

export const deletePlan = createAsyncThunk(
  "subscriptions/deletePlan",
  async (id) => id
);

export const updateSubscriber = createAsyncThunk(
  "subscriptions/updateSubscriber",
  async (subscriber) => subscriber
);

export const suspendSubscriber = createAsyncThunk(
  "subscriptions/suspendSubscriber",
  async (id) => id
);

export const decidePayment = createAsyncThunk(
  "subscriptions/decidePayment",
  async ({ id, status, remarks }) => ({ id, status, remarks })
);

export const saveSettings = createAsyncThunk(
  "subscriptions/saveSettings",
  async (settings) => settings
);

export const createPlan = createAsyncThunk(
  "subscriptions/createPlan",
  async (form) => ({
    ...form,
    id: `p${Date.now()}`,
    subscriberCount: 0,
  })
);

export const updatePlan = createAsyncThunk(
  "subscriptions/updatePlan",
  async ({ id, data }) => ({ ...data, id })
);

/* ============================================================
   SLICE
   ============================================================ */

const initialState = {
  plans: [],
  subscribers: [],
  payments: [],
  renewals: [],
  settings: STATIC_SETTINGS,
  options: {
    statuses: ["Active", "Expiring", "Expired", "Suspended"],
    decisions: ["Approved", "Rejected"],
    intervals: ["Monthly", "Yearly"],
  },
  loading: false,
  error: null,
  submitting: false,
  submittingError: null,
};

const subscriptionSlice = createSlice({
  name: "subscriptions",
  initialState,
  reducers: {
    resetSubscriptionState: () => initialState,

    // local-only helpers (optional, for optimistic UI)
    setPlanLocal: (state, action) => {
      const idx = state.plans.findIndex((p) => p.id === action.payload.id);
      if (idx >= 0) state.plans[idx] = action.payload;
      else state.plans.push(action.payload);
    },
    clearSubmittingError: (state) => {
    state.submittingError = null;
  },
  },
  extraReducers: (builder) => {
    builder
      /* ---- fetchSubscriptions ---- */
      .addCase(fetchSubscriptions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubscriptions.fulfilled, (state, action) => {
        state.loading = false;
        state.plans = action.payload.plans;
        state.subscribers = action.payload.subscribers;
        state.payments = action.payload.payments;
        state.renewals = action.payload.renewals;
        state.settings = action.payload.settings;
      })
      .addCase(fetchSubscriptions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error?.message || "Failed to load subscriptions";
      })

      /* ---- fetchSubscriptionOptions ---- */
      .addCase(fetchSubscriptionOptions.fulfilled, (state, action) => {
        state.options = action.payload;
      })

      /* ---- savePlan ---- */
      .addCase(savePlan.pending, (state) => {
        state.submitting = true;
        state.submittingError = null;
      })
      .addCase(savePlan.fulfilled, (state, action) => {
        state.submitting = false;
        const plan = action.payload;
        const idx = state.plans.findIndex((p) => p.id === plan.id);
        if (idx >= 0) state.plans[idx] = { ...state.plans[idx], ...plan };
        else state.plans.push({ ...plan, id: plan.id || `p${Date.now()}` });
      })
      .addCase(savePlan.rejected, (state, action) => {
        state.submitting = false;
        state.submittingError = action.error?.message || "Failed to save plan";
      })

      /* ---- deletePlan ---- */
      .addCase(deletePlan.pending, (state) => {
        state.submitting = true;
        state.submittingError = null;
      })
      .addCase(deletePlan.fulfilled, (state, action) => {
        state.submitting = false;
        state.plans = state.plans.filter((p) => p.id !== action.payload);
      })
      .addCase(deletePlan.rejected, (state, action) => {
        state.submitting = false;
        state.submittingError = action.error?.message || "Failed to delete plan";
      })

      /* ---- updateSubscriber ---- */
      .addCase(updateSubscriber.fulfilled, (state, action) => {
        const sub = action.payload;
        const idx = state.subscribers.findIndex((s) => s.id === sub.id);
        if (idx >= 0) state.subscribers[idx] = { ...state.subscribers[idx], ...sub };
        else state.subscribers.push(sub);
      })

      /* ---- suspendSubscriber ---- */
      .addCase(suspendSubscriber.fulfilled, (state, action) => {
        const idx = state.subscribers.findIndex((s) => s.id === action.payload);
        if (idx >= 0) state.subscribers[idx].status = "Suspended";
      })

      /* ---- decidePayment ---- */
      .addCase(decidePayment.fulfilled, (state, action) => {
        const { id, status, remarks } = action.payload;
        const idx = state.payments.findIndex((p) => p.id === id);
        if (idx >= 0) {
          state.payments[idx].status = status;
          state.payments[idx].remarks = remarks || state.payments[idx].remarks;
        }
        // append to renewal history
        const pay = state.payments[idx];
        if (pay) {
          state.renewals.unshift({
            id: `h${Date.now()}`,
            date: new Date().toISOString().slice(0, 10),
            client: pay.client,
            plan: "—",
            amount: pay.amount,
            validPeriod: "—",
            decision: status,
            reviewedBy: "Admin",
            remarks: remarks || "",
          });
        }
      })

      /* ---- saveSettings ---- */
      .addCase(saveSettings.fulfilled, (state, action) => {
        state.settings = { ...state.settings, ...action.payload };
      });
  },
});

export const { resetSubscriptionState, setPlanLocal, clearSubmittingError } = subscriptionSlice.actions;
export default subscriptionSlice.reducer;