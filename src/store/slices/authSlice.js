import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../../utils/apiClient";

// Update the loginUser thunk
export const loginUser = createAsyncThunk(
  "auth/login",
  async ({ email, password, agreeToTerms }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post("/auth/login", {
        username: email,
        password,
        agreeToTerms
      });

      const data = response.data.data;
      const { access_token, user } = data;

      // Store unified token
      localStorage.setItem("auth-token", access_token);
      localStorage.setItem("user-type", user.type);
      localStorage.setItem("user-data", JSON.stringify(user));

      // Store role-specific tokens for backward compatibility
      if (user.type === "admin") {
        localStorage.setItem("hr-token", access_token);
        localStorage.setItem("hr-user", JSON.stringify(user));
      } else if (user.type === "employee") {
        localStorage.setItem("employee-token", access_token);
        localStorage.setItem("employee-user", JSON.stringify(user));
      }

      // Store remember me info if checked
      if (typeof window !== 'undefined') {
        const rememberMe = localStorage.getItem("remember-me") === "true";
        if (rememberMe) {
          localStorage.setItem("remembered-email", email);
        }
      }

      return data;
    } catch (error) {
      console.error("Login error:", error.response?.data);
      const errorMessage = 
        error.response?.data?.message ||      // { message: "..." }
        error.response?.data?.error ||        // { error: "..." }
        error.response?.data?.errors?.message || // { errors: { message: "..." } }
        (typeof error.response?.data === 'string' ? error.response.data : null) || // plain string response
        error.message ||                       // Axios error message
        "Login failed. Please check your credentials.";
      
      return rejectWithValue(errorMessage);
    }
  }
);

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  // Clear all storage
  localStorage.removeItem("auth-token");
  localStorage.removeItem("user-type");
  localStorage.removeItem("user-data");
  localStorage.removeItem("hr-token");
  localStorage.removeItem("hr-user");
  localStorage.removeItem("employee-token");
  localStorage.removeItem("employee-user");
  localStorage.removeItem("remember-me");
  localStorage.removeItem("remembered-email");
  localStorage.removeItem("regional_settings");

  return null;
});

export const initializeAuth = createAsyncThunk(
  "auth/initialize",
  async (_, { rejectWithValue }) => {
    const token = localStorage.getItem("auth-token");
    if (!token) return rejectWithValue("No token");

    try {
      const response = await apiClient.get("/auth/me");
      return response.data.data;
    } catch {
      // Token is invalid/expired — clear everything
      localStorage.removeItem("auth-token");
      localStorage.removeItem("user-type");
      localStorage.removeItem("user-data");
      localStorage.removeItem("hr-token");
      localStorage.removeItem("hr-user");
      localStorage.removeItem("employee-token");
      localStorage.removeItem("employee-user");
      return rejectWithValue("Invalid token");
    }
  }
);

// ===== ADDED: Request Password Reset =====
export const requestPasswordReset = createAsyncThunk(
  "auth/requestPasswordReset",
  async ({ email }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post("/auth/forgot-password", {
        email,
      });

      if (
        response.data?.status === "success" ||
        response.data?.success
      ) {
        return {
          message:
            response.data?.message ||
            "Password reset code sent to your email",
        };
      }

      return rejectWithValue(
        response.data?.message || "Failed to send reset code"
      );
    } catch (error) {
      console.error(
        "Request password reset error:",
        error.response?.data
      );

      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to send reset code. Please try again."
      );
    }
  }
);

// ===== ADDED: Reset Password =====
export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ email, code, password, passwordConfirmation }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post("/auth/reset-password", {
        email,
        code,
        password,
        password_confirmation: passwordConfirmation,
      });

      if (
        response.data?.status === "success" ||
        response.data?.success
      ) {
        return {
          message:
            response.data?.message ||
            "Password reset successfully",
        };
      }

      return rejectWithValue(
        response.data?.message || "Failed to reset password"
      );
    } catch (error) {
      console.error(
        "Reset password error:",
        error.response?.data
      );

      if (error.response?.data?.errors) {
        const messages = Object.values(error.response.data.errors)
          .flat()
          .join(", ");

        return rejectWithValue(messages);
      }

      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to reset password. Please try again."
      );
    }
  }
);

// Update user profile
export const updateUserProfile = createAsyncThunk(
  "auth/updateProfile",
  async (profileData, { rejectWithValue, getState }) => {
    try {
      const response = await apiClient.post("/employee/update-profile", {
        name: profileData.fullName,
        email: profileData.email,
      });

      if (response.data.status === "success") {
        const updatedUser = response.data.data || response.data.user;

        // Get current user from state
        const currentUser = getState().auth.user;

        // Merge the updated data
        const newUserData = {
          ...currentUser,
          ...updatedUser,
          name: updatedUser.name || updatedUser.employee?.name || profileData.fullName,
          email: updatedUser.email || profileData.email,
        };

        // Update localStorage with complete user data
        localStorage.setItem("user-data", JSON.stringify(newUserData));

        // Update role-specific storage
        const userType = localStorage.getItem("user-type");
        if (userType === "admin") {
          localStorage.setItem("hr-user", JSON.stringify(newUserData));
        } else if (userType === "employee") {
          localStorage.setItem("employee-user", JSON.stringify(newUserData));
        }

        return newUserData;
      } else {
        return rejectWithValue(response.data.message || "Profile update failed");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to update profile"
      );
    }
  }
);

// Fetch current user data (to sync after refresh)
export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/employee/profile");

      if (response.data.status === "success") {
        const userData = response.data.data || response.data.user;

        // Update localStorage
        localStorage.setItem("user-data", JSON.stringify(userData));

        // Update role-specific storage
        const userType = localStorage.getItem("user-type");
        if (userType === "admin") {
          localStorage.setItem("hr-user", JSON.stringify(userData));
        } else if (userType === "employee") {
          localStorage.setItem("employee-user", JSON.stringify(userData));
        }

        return userData;
      }
      return rejectWithValue("Failed to fetch user data");
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch user");
    }
  }
);

export const sendLoginOtp = createAsyncThunk(
  "auth/sendLoginOtp",
  async ({ email }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post("/auth/login/send-otp", {
        email,
      });
      return response.data?.message || "OTP sent to your email";
    } catch (error) {
      console.error("Send OTP error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Failed to send OTP. Please try again."
      );
    }
  }
);

// ✅ 2. Verify OTP for Login
export const verifyLoginOtp = createAsyncThunk(
  "auth/verifyLoginOtp",
  async ({ email, otp, agreeToTerms }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post("/auth/login/verify-otp", {
        email,
        otp,
        agreeToTerms,
      });

      const data = response.data.data;
      const { access_token, user } = data;

      // Store tokens exactly like the password login
      localStorage.setItem("auth-token", access_token);
      localStorage.setItem("user-type", user.type);
      localStorage.setItem("user-data", JSON.stringify(user));

      if (user.type === "admin") {
        localStorage.setItem("hr-token", access_token);
        localStorage.setItem("hr-user", JSON.stringify(user));
      } else if (user.type === "employee") {
        localStorage.setItem("employee-token", access_token);
        localStorage.setItem("employee-user", JSON.stringify(user));
      }

      return data;
    } catch (error) {
      console.error("Verify OTP error:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Invalid OTP. Please try again."
      );
    }
  }
);

const getUserFromStorage = () => {
  const userData = localStorage.getItem("user-data");
  if (userData) {
    const user = JSON.parse(userData);
    return {
      ...user,
      name: user.employee?.name || user.username || user.name,
    };
  }
  return null;
};

const initialState = {
  user: getUserFromStorage(),
  token: localStorage.getItem("auth-token") || null,
  userType: localStorage.getItem("user-type") || null,
  isAuthenticated: !!localStorage.getItem("auth-token"),
  loading: false,
  error: null,
  profileUpdateLoading: false,
  profileUpdateError: null,
  // ===== ADDED: Reset password state =====
  resetSuccess: false,
  resetMessage: "",
  resetError: null,
  // ===== END ADDED =====
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setRememberMe: (state, action) => {
      if (action.payload) {
        localStorage.setItem("remember-me", "true");
      } else {
        localStorage.removeItem("remember-me");
        localStorage.removeItem("remembered-email");
      }
    },
    clearProfileUpdateError: (state) => {
      state.profileUpdateError = null;
    },
    updateUserState: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem("user-data", JSON.stringify(state.user));

      // Update role-specific storage
      const userType = localStorage.getItem("user-type");
      if (userType === "admin") {
        localStorage.setItem("hr-user", JSON.stringify(state.user));
      } else if (userType === "employee") {
        localStorage.setItem("employee-user", JSON.stringify(state.user));
      }
    },
    updateUser: (state, action) => {
      const updatedUser = action.payload;
      state.user = {
        ...state.user,
        ...updatedUser,
        name: updatedUser.name || updatedUser.employee?.name || state.user?.name,
        email: updatedUser.email || state.user?.email,
        username: updatedUser.username || state.user?.username,
      };
      // Update localStorage
      localStorage.setItem("user-data", JSON.stringify(state.user));

      // Update role-specific storage
      const userType = localStorage.getItem("user-type");
      if (userType === "admin") {
        localStorage.setItem("hr-user", JSON.stringify(state.user));
      } else if (userType === "employee") {
        localStorage.setItem("employee-user", JSON.stringify(state.user));
      }
    },
    // ===== ADDED: Clear reset state =====
    clearResetState: (state) => {
      state.resetSuccess = false;
      state.resetMessage = "";
      state.resetError = null;
    },
    // ===== END ADDED =====
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.access_token;
        state.userType = action.payload.user.type;
        state.user = {
          ...action.payload.user,
          name: action.payload.user.employee?.name || action.payload.user.username,
        };
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
      })
      .addCase(initializeAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.userType = action.payload.user?.type;
        state.user = {
          ...action.payload.user,
          name: action.payload.user?.employee?.name || action.payload.user?.username,
        };
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.userType = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.userType = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.error = null;
        state.profileUpdateLoading = false;
        state.profileUpdateError = null;
        // ===== ADDED =====
        state.resetSuccess = false;
        state.resetMessage = "";
        state.resetError = null;
        // ===== END ADDED =====
      })
      // Update Profile
      .addCase(updateUserProfile.pending, (state) => {
        state.profileUpdateLoading = true;
        state.profileUpdateError = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.profileUpdateLoading = false;
        state.user = action.payload;
        // Update localStorage to ensure consistency
        localStorage.setItem("user-data", JSON.stringify(action.payload));
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.profileUpdateLoading = false;
        state.profileUpdateError = action.payload;
      })
      // Fetch current user
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
      })

      // ===== ADDED: Request Password Reset =====
      .addCase(requestPasswordReset.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.resetSuccess = false;
        state.resetMessage = "";
        state.resetError = null;
      })
      .addCase(requestPasswordReset.fulfilled, (state, action) => {
        state.loading = false;
        state.resetSuccess = true;
        state.resetMessage = action.payload.message;
        state.resetError = null;
      })
      .addCase(requestPasswordReset.rejected, (state, action) => {
        state.loading = false;
        state.resetSuccess = false;
        state.resetMessage = "";
        state.resetError = action.payload || "Failed to send reset code";
        state.error = action.payload || "Failed to send reset code";
      })

      // ===== ADDED: Reset Password =====
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.resetSuccess = false;
        state.resetMessage = "";
        state.resetError = null;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.resetSuccess = true;
        state.resetMessage = action.payload.message;
        state.resetError = null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.resetSuccess = false;
        state.resetMessage = "";
        state.resetError = action.payload || "Failed to reset password";
        state.error = action.payload || "Failed to reset password";
      })
      // Inside authSlice.js extraReducers:
      // ===== ADDED: Verify Login OTP =====
      .addCase(verifyLoginOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyLoginOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.access_token;
        state.userType = action.payload.user.type;
        state.user = {
          ...action.payload.user,
          name: action.payload.user.employee?.name || action.payload.user.username,
        };
      })
      .addCase(verifyLoginOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
      });
      
      // ===== END ADDED =====
  },
});

export const {
  clearError,
  setRememberMe,
  clearProfileUpdateError,
  updateUserState,
  updateUser,
  clearResetState,   // ADDED
} = authSlice.actions;

export default authSlice.reducer;