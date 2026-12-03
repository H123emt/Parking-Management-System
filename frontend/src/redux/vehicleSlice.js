import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as vehicleService from "../service/vehicleService";
import { extractApiError } from "../auth/authHelper";

export const fetchVehicles = createAsyncThunk(
  "vehicle/fetchVehicles",
  async (_, { rejectWithValue }) => {
    try {
      const data = await vehicleService.getVehicles();
      return data.data || [];
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to load vehicles."));
    }
  }
);

export const createVehicle = createAsyncThunk(
  "vehicle/createVehicle",
  async (payload, { rejectWithValue }) => {
    try {
      return await vehicleService.createVehicle(payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to add vehicle."));
    }
  }
);

export const updateVehicle = createAsyncThunk(
  "vehicle/updateVehicle",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await vehicleService.updateVehicle(id, payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to update vehicle."));
    }
  }
);

export const deleteVehicle = createAsyncThunk(
  "vehicle/deleteVehicle",
  async (id, { rejectWithValue }) => {
    try {
      await vehicleService.deleteVehicle(id);
      return id;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to delete vehicle."));
    }
  }
);

const vehicleSlice = createSlice({
  name: "vehicle",
  initialState: {
    list: [],
    loading: false,
    submitting: false,
    error: null,
    fieldErrors: {},
  },
  reducers: {
    clearVehicleErrors: (state) => {
      state.error = null;
      state.fieldErrors = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVehicles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVehicles.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchVehicles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to load vehicles.";
      })
      .addCase(createVehicle.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(createVehicle.fulfilled, (state, action) => {
        state.submitting = false;
        if (action.payload.data) {
          state.list.unshift(action.payload.data);
        }
      })
      .addCase(createVehicle.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload?.message || "Failed to add vehicle.";
        state.fieldErrors = action.payload?.errors || {};
      })
      .addCase(updateVehicle.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(updateVehicle.fulfilled, (state, action) => {
        state.submitting = false;
        const updated = action.payload.data;
        if (updated) {
          state.list = state.list.map((v) => (v.id === updated.id ? updated : v));
        }
      })
      .addCase(updateVehicle.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload?.message || "Failed to update vehicle.";
        state.fieldErrors = action.payload?.errors || {};
      })
      .addCase(deleteVehicle.fulfilled, (state, action) => {
        state.list = state.list.filter((v) => v.id !== action.payload);
      });
  },
});

export const { clearVehicleErrors } = vehicleSlice.actions;
export default vehicleSlice.reducer;
