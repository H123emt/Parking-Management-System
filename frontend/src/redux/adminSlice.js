import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as adminService from "../service/adminService";
import { extractApiError } from "../auth/authHelper";

export const fetchAdminUsers = createAsyncThunk(
  "admin/fetchUsers",
  async (params, { rejectWithValue }) => {
    try {
      return await adminService.getAdminUsers(params);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to load users."));
    }
  }
);

export const updateAdminUserRole = createAsyncThunk(
  "admin/updateUserRole",
  async ({ id, role }, { rejectWithValue }) => {
    try {
      return await adminService.updateUserRole(id, role);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to update user role."));
    }
  }
);

export const toggleAdminUserStatus = createAsyncThunk(
  "admin/toggleUserStatus",
  async (id, { rejectWithValue }) => {
    try {
      return await adminService.toggleUserStatus(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to toggle user status."));
    }
  }
);

export const deleteAdminUser = createAsyncThunk(
  "admin/deleteUser",
  async (id, { rejectWithValue }) => {
    try {
      await adminService.deleteUser(id);
      return id;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to delete user."));
    }
  }
);

export const fetchAdminSocieties = createAsyncThunk(
  "admin/fetchSocieties",
  async (params, { rejectWithValue }) => {
    try {
      return await adminService.getAdminSocieties(params);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to load societies."));
    }
  }
);

export const updateAdminSocietyStatus = createAsyncThunk(
  "admin/updateSocietyStatus",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await adminService.updateSocietyStatus(id, payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to update society status."));
    }
  }
);

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    users: [],
    usersMeta: { current_page: 1, last_page: 1, total: 0 },
    societies: [],
    societiesMeta: { current_page: 1, last_page: 1, total: 0 },
    loading: false,
    actionLoading: false,
    error: null,
  },
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.data || [];
        state.usersMeta = action.payload.meta || { current_page: 1, last_page: 1, total: 0 };
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to load users.";
      })
      .addCase(updateAdminUserRole.fulfilled, (state, action) => {
        const updated = action.payload.data;
        if (updated) {
          state.users = state.users.map((u) => (u.id === updated.id ? updated : u));
        }
      })
      .addCase(toggleAdminUserStatus.fulfilled, (state, action) => {
        const updated = action.payload.data;
        if (updated) {
          state.users = state.users.map((u) => (u.id === updated.id ? updated : u));
        }
      })
      .addCase(deleteAdminUser.fulfilled, (state, action) => {
        state.users = state.users.filter((u) => u.id !== action.payload);
      })
      .addCase(fetchAdminSocieties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminSocieties.fulfilled, (state, action) => {
        state.loading = false;
        state.societies = action.payload.data || [];
        state.societiesMeta = action.payload.meta || { current_page: 1, last_page: 1, total: 0 };
      })
      .addCase(fetchAdminSocieties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to load societies.";
      })
      .addCase(updateAdminSocietyStatus.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(updateAdminSocietyStatus.fulfilled, (state, action) => {
        state.actionLoading = false;
        const updated = action.payload.data;
        if (updated) {
          state.societies = state.societies.map((s) => (s.id === updated.id ? updated : s));
        }
      })
      .addCase(updateAdminSocietyStatus.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Failed to update society status.";
      });
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;
