import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as parkingSpaceService from "../service/parkingSpaceService";
import { extractApiError } from "../auth/authHelper";

export const fetchCities = createAsyncThunk(
  "parkingSpace/fetchCities",
  async (_, { rejectWithValue }) => {
    try {
      const data = await parkingSpaceService.getActiveCities();
      return data.data || [];
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to load cities."));
    }
  }
);

export const browseSlots = createAsyncThunk(
  "parkingSpace/browseSlots",
  async (params, { rejectWithValue }) => {
    try {
      return await parkingSpaceService.browseParkingSpaces(params);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to browse parking spaces."));
    }
  }
);

export const fetchManagedSlots = createAsyncThunk(
  "parkingSpace/fetchManagedSlots",
  async (params, { rejectWithValue }) => {
    try {
      return await parkingSpaceService.getParkingSpaces(params);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to load parking spaces."));
    }
  }
);

export const createSlot = createAsyncThunk(
  "parkingSpace/createSlot",
  async (payload, { rejectWithValue }) => {
    try {
      return await parkingSpaceService.createParkingSpace(payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to create parking space."));
    }
  }
);

export const updateSlot = createAsyncThunk(
  "parkingSpace/updateSlot",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await parkingSpaceService.updateParkingSpace(id, payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to update parking space."));
    }
  }
);

export const deleteSlot = createAsyncThunk(
  "parkingSpace/deleteSlot",
  async (id, { rejectWithValue }) => {
    try {
      await parkingSpaceService.deleteParkingSpace(id);
      return id;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to delete parking space."));
    }
  }
);

export const toggleSlotStatus = createAsyncThunk(
  "parkingSpace/toggleSlotStatus",
  async (id, { rejectWithValue }) => {
    try {
      return await parkingSpaceService.toggleParkingSpaceStatus(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to toggle parking space status."));
    }
  }
);

const parkingSpaceSlice = createSlice({
  name: "parkingSpace",
  initialState: {
    cities: [],
    browseList: [],
    browseMeta: { current_page: 1, last_page: 1, total: 0 },
    managedList: [],
    managedMeta: { current_page: 1, last_page: 1, total: 0 },
    loading: false,
    submitting: false,
    error: null,
    fieldErrors: {},
  },
  reducers: {
    clearSlotErrors: (state) => {
      state.error = null;
      state.fieldErrors = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCities.fulfilled, (state, action) => {
        state.cities = action.payload;
      })
      .addCase(browseSlots.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(browseSlots.fulfilled, (state, action) => {
        state.loading = false;
        state.browseList = action.payload.data || [];
        state.browseMeta = action.payload.meta || { current_page: 1, last_page: 1, total: 0 };
      })
      .addCase(browseSlots.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to load parking spaces.";
      })
      .addCase(fetchManagedSlots.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchManagedSlots.fulfilled, (state, action) => {
        state.loading = false;
        state.managedList = action.payload.data || [];
        state.managedMeta = action.payload.meta || { current_page: 1, last_page: 1, total: 0 };
      })
      .addCase(fetchManagedSlots.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to load parking spaces.";
      })
      .addCase(createSlot.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(createSlot.fulfilled, (state, action) => {
        state.submitting = false;
        if (action.payload.data) {
          state.managedList.unshift(action.payload.data);
        }
      })
      .addCase(createSlot.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload?.message || "Failed to create parking space.";
        state.fieldErrors = action.payload?.errors || {};
      })
      .addCase(updateSlot.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(updateSlot.fulfilled, (state, action) => {
        state.submitting = false;
        const updated = action.payload.data;
        if (updated) {
          state.managedList = state.managedList.map((s) => (s.id === updated.id ? updated : s));
        }
      })
      .addCase(updateSlot.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload?.message || "Failed to update parking space.";
        state.fieldErrors = action.payload?.errors || {};
      })
      .addCase(deleteSlot.fulfilled, (state, action) => {
        state.managedList = state.managedList.filter((s) => s.id !== action.payload);
      })
      .addCase(toggleSlotStatus.fulfilled, (state, action) => {
        const updated = action.payload.data;
        if (updated) {
          state.managedList = state.managedList.map((s) => (s.id === updated.id ? updated : s));
        }
      });
  },
});

export const { clearSlotErrors } = parkingSpaceSlice.actions;
export default parkingSpaceSlice.reducer;
