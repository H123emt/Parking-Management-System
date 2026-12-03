import { createSlice } from "@reduxjs/toolkit";

let nextId = 1;

const toastSlice = createSlice({
  name: "toast",
  initialState: {
    items: [],
  },
  reducers: {
    showToast: {
      reducer: (state, action) => {
        state.items.push(action.payload);
      },
      prepare: ({ type = "info", message, duration = 4000 }) => ({
        payload: {
          id: nextId++,
          type,
          message,
          duration,
        },
      }),
    },
    dismissToast: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    clearToasts: (state) => {
      state.items = [];
    },
  },
});

export const { showToast, dismissToast, clearToasts } = toastSlice.actions;
export default toastSlice.reducer;
