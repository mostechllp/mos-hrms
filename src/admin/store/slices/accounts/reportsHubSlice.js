import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../../../../utils/apiClient";

const HUB_BASE = "/admin/accounts/reports/hub";

const apiError = (err, fallback) => {
  const data = err.response?.data;
  const firstFieldError = data?.errors && Object.values(data.errors).flat()[0];
  return firstFieldError || data?.message || err.message || fallback;
};

/* =====================================================================
   THUNKS
   ===================================================================== */

export const fetchHubHome = createAsyncThunk(
  "reportsHub/fetchHome",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${HUB_BASE}/home`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load reports hub"));
    }
  },
);

export const fetchHubCategories = createAsyncThunk(
  "reportsHub/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${HUB_BASE}/categories`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load categories"));
    }
  },
);

export const recordVisit = createAsyncThunk(
  "reportsHub/recordVisit",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post(`${HUB_BASE}/visit`, payload);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to record visit"));
    }
  },
);

export const fetchFavorites = createAsyncThunk(
  "reportsHub/fetchFavorites",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${HUB_BASE}/favorites`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load favorites"));
    }
  },
);

export const toggleFavorite = createAsyncThunk(
  "reportsHub/toggleFavorite",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post(
        `${HUB_BASE}/favorites/toggle`,
        payload,
      );
      return { payload, data: data.data ?? data };
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to toggle favorite"));
    }
  },
);

export const fetchSharedReports = createAsyncThunk(
  "reportsHub/fetchSharedReports",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${HUB_BASE}/shared`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load shared reports"));
    }
  },
);

export const fetchMyReports = createAsyncThunk(
  "reportsHub/fetchMyReports",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${HUB_BASE}/my-reports`, {
        params,
      });
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load my reports"));
    }
  },
);

export const fetchSchedules = createAsyncThunk(
  "reportsHub/fetchSchedules",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.get(`${HUB_BASE}/schedules`);
      return data.data ?? data;
    } catch (err) {
      return rejectWithValue(apiError(err, "Failed to load schedules"));
    }
  },
);

/* =====================================================================
   SLICE
   ===================================================================== */

const initialState = {
  homeData: null,
  categories: null,
  favorites: [],
  sharedReports: [],
  myReports: [],
  schedules: [],
  loading: false,
  actionLoading: false,
  error: null,
};

const reportsHubSlice = createSlice({
  name: "reportsHub",
  initialState,
  reducers: {
    clearHubError: (s) => {
      s.error = null;
    },
  },
  extraReducers: (builder) => {
    const addLoadingCases = (thunk, dataKey) => {
      builder
        .addCase(thunk.pending, (s) => {
          s.loading = true;
          s.error = null;
        })
        .addCase(thunk.fulfilled, (s, a) => {
          s.loading = false;
          s[dataKey] = a.payload;
        })
        .addCase(thunk.rejected, (s, a) => {
          s.loading = false;
          s.error = a.payload;
        });
    };

    // replace the generic addLoadingCases usage for list endpoints
    const addListCases = (thunk, dataKey) => {
      builder
        .addCase(thunk.pending, (s) => {
          s.loading = true;
          s.error = null;
        })
        .addCase(thunk.fulfilled, (s, a) => {
          s.loading = false;
          const p = a.payload;
          s[dataKey] = Array.isArray(p?.items)
            ? p.items
            : Array.isArray(p)
              ? p
              : [];
        })
        .addCase(thunk.rejected, (s, a) => {
          s.loading = false;
          s.error = a.payload;
        });
    };

    const addActionCases = (thunk, onSuccess) => {
      builder
        .addCase(thunk.pending, (s) => {
          s.actionLoading = true;
          s.error = null;
        })
        .addCase(thunk.fulfilled, (s, a) => {
          s.actionLoading = false;
          if (onSuccess) onSuccess(s, a.payload);
        })
        .addCase(thunk.rejected, (s, a) => {
          s.actionLoading = false;
          s.error = a.payload;
        });
    };

    addListCases(fetchFavorites, "favorites");
    addListCases(fetchSharedReports, "sharedReports");
    addListCases(fetchMyReports, "myReports");
    addListCases(fetchSchedules, "schedules");

    addLoadingCases(fetchHubHome, "homeData");
    addLoadingCases(fetchHubCategories, "categories");

    addActionCases(toggleFavorite, (s, { payload: req }) => {
      const sameReport = (f) =>
        req.report_slug
          ? (f.report_slug ?? f.slug ?? f.report_id) === req.report_slug
          : String(f.report_id) === String(req.report_id);

      if (req.action === "remove") {
        s.favorites = s.favorites.filter((f) => !sameReport(f));
      } else if (!s.favorites.some(sameReport)) {
        s.favorites.push({ ...req, is_favorite: true });
      }
    });
  },
});

export const { clearHubError } = reportsHubSlice.actions;
export default reportsHubSlice.reducer;
