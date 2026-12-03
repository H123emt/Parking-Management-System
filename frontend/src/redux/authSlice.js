import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as authService from "../service/authService";
import * as settingsService from "../service/settingsService";
import {
  clearAuthSession,
  extractApiError,
  getStoredToken,
  getStoredUser,
  saveAuthSession,
} from "../auth/authHelper";

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const data = await authService.login(credentials);
      saveAuthSession(data.data.token, data.data.user);
      return data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Login failed."));
    }
  }
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (payload, { rejectWithValue }) => {
    try {
      const data = await authService.register(payload);
      saveAuthSession(data.data.token, data.data.user);
      return data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Registration failed."));
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const data = await authService.getCurrentUser();
      const token = getStoredToken();
      saveAuthSession(token, data.data);
      return data.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to load user profile."));
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      clearAuthSession();
      return true;
    } catch (error) {
      // Clear local session even if server token was already revoked
      clearAuthSession();
      return rejectWithValue(extractApiError(error, "Logout failed."));
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  "auth/updateProfile",
  async (payload, { rejectWithValue }) => {
    try {
      const data = await settingsService.updateProfile(payload);
      const token = getStoredToken();
      saveAuthSession(token, data.data);
      return data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to update profile."));
    }
  }
);

export const updateUserPassword = createAsyncThunk(
  "auth/updatePassword",
  async (payload, { rejectWithValue }) => {
    try {
      const data = await settingsService.updatePassword(payload);
      return data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to update password."));
    }
  }
);

export const deleteUserAccount = createAsyncThunk(
  "auth/deleteAccount",
  async (payload, { rejectWithValue }) => {
    try {
      const data = await settingsService.deleteAccount(payload);
      clearAuthSession();
      return data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to delete account."));
    }
  }
);

const initialToken = getStoredToken();
const initialUser = getStoredUser();

const authSlice = createSlice({
  name: "auth",
  initialState: {
    token: initialToken,
    user: initialUser,
    isAuthenticated: Boolean(initialToken && initialUser),
    loading: false,
    error: null,
    fieldErrors: {},
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
      state.fieldErrors = {};
    },
    setAuthUser: (state, action) => {
      state.user = action.payload;
      saveAuthSession(state.token, action.payload);
    },
    forceLogout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      clearAuthSession();
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.data.token;
        state.user = action.payload.data.user;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Login failed.";
        state.fieldErrors = action.payload?.errors || {};
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.data.token;
        state.user = action.payload.data.user;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Registration failed.";
        state.fieldErrors = action.payload?.errors || {};
      })
      // Fetch Current User
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = Boolean(state.token && action.payload);
      })
      // Logout
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.loading = false;
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
      })
      // Update Profile
      .addCase(updateUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data;
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Profile update failed.";
        state.fieldErrors = action.payload?.errors || {};
      })
      // Update Password
      .addCase(updateUserPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(updateUserPassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateUserPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Password update failed.";
        state.fieldErrors = action.payload?.errors || {};
      })
      // Delete Account
      .addCase(deleteUserAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(deleteUserAccount.fulfilled, (state) => {
        state.loading = false;
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(deleteUserAccount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Account deletion failed.";
        state.fieldErrors = action.payload?.errors || {};
      });
  },
});

export const { clearAuthError, setAuthUser, forceLogout } = authSlice.actions;
export default authSlice.reducer;
