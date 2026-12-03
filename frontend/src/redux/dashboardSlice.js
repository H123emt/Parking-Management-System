import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as dashboardService from "../service/dashboardService";
import { extractApiError } from "../auth/authHelper";

export const fetchDashboard = createAsyncThunk(
  "dashboard/fetchDashboard",
  async (_, { rejectWithValue }) => {
    try {
      const data = await dashboardService.getDashboard();
      return data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to load dashboard."));
    }
  }
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState: {
    role: null,
    stats: {},
    recentBookings: [],
    recentSlots: [],
    mySlots: [],
    myBookings: [],
    availableSlots: [],
    societyBlocked: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearDashboardError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.societyBlocked = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.role = action.payload.role;
        const payloadData = action.payload.data || {};
        state.stats = payloadData.stats || {};
        state.recentBookings = payloadData.recent_bookings || [];
        state.recentSlots = payloadData.recent_slots || [];
        state.mySlots = payloadData.my_slots || [];
        state.myBookings = payloadData.my_bookings || [];
        state.availableSlots = payloadData.available_slots || [];
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        if (action.payload?.status === 403 && action.payload?.raw?.role === "society") {
          state.societyBlocked = action.payload.raw;
        } else {
          state.error = action.payload?.message || "Failed to load dashboard.";
        }
      });
  },
});

export const { clearDashboardError } = dashboardSlice.actions;
export default dashboardSlice.reducer;
