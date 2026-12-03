import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as bookingService from "../service/bookingService";
import { extractApiError } from "../auth/authHelper";

export const fetchBookings = createAsyncThunk(
  "booking/fetchBookings",
  async (params, { rejectWithValue }) => {
    try {
      return await bookingService.getBookings(params);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to load bookings."));
    }
  }
);

export const fetchBookingById = createAsyncThunk(
  "booking/fetchBookingById",
  async (id, { rejectWithValue }) => {
    try {
      return await bookingService.getBookingById(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to load booking details."));
    }
  }
);

export const createBooking = createAsyncThunk(
  "booking/createBooking",
  async (payload, { rejectWithValue }) => {
    try {
      return await bookingService.createBooking(payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to create booking."));
    }
  }
);

export const cancelBooking = createAsyncThunk(
  "booking/cancelBooking",
  async (id, { rejectWithValue }) => {
    try {
      return await bookingService.cancelBooking(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to cancel booking."));
    }
  }
);

export const checkInBooking = createAsyncThunk(
  "booking/checkInBooking",
  async (id, { rejectWithValue }) => {
    try {
      return await bookingService.checkInBooking(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Check-in failed."));
    }
  }
);

export const checkOutBooking = createAsyncThunk(
  "booking/checkOutBooking",
  async (id, { rejectWithValue }) => {
    try {
      return await bookingService.checkOutBooking(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Check-out failed."));
    }
  }
);

export const expireBooking = createAsyncThunk(
  "booking/expireBooking",
  async (id, { rejectWithValue }) => {
    try {
      return await bookingService.expireBooking(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to mark booking as expired."));
    }
  }
);

export const initiateBookingPayment = createAsyncThunk(
  "booking/initiatePayment",
  async (id, { rejectWithValue }) => {
    try {
      return await bookingService.initiatePayment(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to initialize payment."));
    }
  }
);

export const verifyBookingPayment = createAsyncThunk(
  "booking/verifyPayment",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await bookingService.verifyBookingPayment(id, payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Payment verification failed."));
    }
  }
);

export const fetchBookingInvoice = createAsyncThunk(
  "booking/fetchInvoice",
  async (id, { rejectWithValue }) => {
    try {
      return await bookingService.getBookingInvoice(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Failed to load invoice."));
    }
  }
);

const updateBookingInList = (list, updated) => {
  if (!updated) return list;
  return list.map((b) => (b.id === updated.id ? updated : b));
};

const bookingSlice = createSlice({
  name: "booking",
  initialState: {
    list: [],
    meta: { current_page: 1, last_page: 1, total: 0 },
    selectedBooking: null,
    invoice: null,
    paymentOrder: null,
    loading: false,
    actionLoading: false,
    error: null,
    fieldErrors: {},
  },
  reducers: {
    clearBookingErrors: (state) => {
      state.error = null;
      state.fieldErrors = {};
    },
    clearBookingInvoice: (state) => {
      state.invoice = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBookings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data || [];
        state.meta = action.payload.meta || { current_page: 1, last_page: 1, total: 0 };
      })
      .addCase(fetchBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to load bookings.";
      })
      .addCase(fetchBookingById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBookingById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedBooking = action.payload.data || null;
      })
      .addCase(fetchBookingById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to load booking.";
      })
      .addCase(createBooking.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.actionLoading = false;
        if (action.payload.data) {
          state.list.unshift(action.payload.data);
          state.selectedBooking = action.payload.data;
        }
        state.paymentOrder = action.payload.payment_order || null;
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Booking creation failed.";
        state.fieldErrors = action.payload?.errors || {};
      })
      .addCase(fetchBookingInvoice.fulfilled, (state, action) => {
        state.invoice = action.payload.data || null;
      })
      .addCase(initiateBookingPayment.fulfilled, (state, action) => {
        state.paymentOrder = action.payload.data || null;
      })
      .addMatcher(
        (action) =>
          [
            cancelBooking.pending.type,
            checkInBooking.pending.type,
            checkOutBooking.pending.type,
            expireBooking.pending.type,
            verifyBookingPayment.pending.type,
          ].includes(action.type),
        (state) => {
          state.actionLoading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          [
            cancelBooking.fulfilled.type,
            checkInBooking.fulfilled.type,
            checkOutBooking.fulfilled.type,
            expireBooking.fulfilled.type,
            verifyBookingPayment.fulfilled.type,
          ].includes(action.type),
        (state, action) => {
          state.actionLoading = false;
          const updated = action.payload?.data;
          if (updated) {
            state.list = updateBookingInList(state.list, updated);
            if (state.selectedBooking?.id === updated.id) {
              state.selectedBooking = updated;
            }
          }
        }
      )
      .addMatcher(
        (action) =>
          [
            cancelBooking.rejected.type,
            checkInBooking.rejected.type,
            checkOutBooking.rejected.type,
            expireBooking.rejected.type,
            verifyBookingPayment.rejected.type,
          ].includes(action.type),
        (state, action) => {
          state.actionLoading = false;
          state.error = action.payload?.message || "Action failed.";
        }
      );
  },
});

export const { clearBookingErrors, clearBookingInvoice } = bookingSlice.actions;
export default bookingSlice.reducer;
