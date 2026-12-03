import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as societyService from "../service/societyService";
import { extractApiError } from "../auth/authHelper";

export const fetchSocietyProfile = createAsyncThunk(
  "society/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const data = await societyService.getSocietyProfile();
      return data.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to load society profile."));
    }
  }
);

export const updateSocietyProfile = createAsyncThunk(
  "society/updateProfile",
  async (payload, { rejectWithValue }) => {
    try {
      return await societyService.updateSocietyProfile(payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to update society profile."));
    }
  }
);

export const updateSocietyPaymentDetails = createAsyncThunk(
  "society/updatePaymentDetails",
  async (payload, { rejectWithValue }) => {
    try {
      return await societyService.updateSocietyPaymentDetails(payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to save payment details."));
    }
  }
);

const societySlice = createSlice({
  name: "society",
  initialState: {
    profile: null,
    loading: false,
    submitting: false,
    error: null,
    fieldErrors: {},
  },
  reducers: {
    clearSocietyErrors: (state) => {
      state.error = null;
      state.fieldErrors = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSocietyProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSocietyProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchSocietyProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to load society profile.";
      })
      .addCase(updateSocietyProfile.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(updateSocietyProfile.fulfilled, (state, action) => {
        state.submitting = false;
        state.profile = action.payload.data;
      })
      .addCase(updateSocietyProfile.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload?.message || "Failed to update society details.";
        state.fieldErrors = action.payload?.errors || {};
      })
      .addCase(updateSocietyPaymentDetails.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(updateSocietyPaymentDetails.fulfilled, (state, action) => {
        state.submitting = false;
        state.profile = action.payload.data;
      })
      .addCase(updateSocietyPaymentDetails.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload?.message || "Failed to save payment details.";
        state.fieldErrors = action.payload?.errors || {};
      });
  },
});

export const { clearSocietyErrors } = societySlice.actions;
export default societySlice.reducer;
