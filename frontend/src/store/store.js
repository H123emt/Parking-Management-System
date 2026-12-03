import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../redux/authSlice";
import dashboardReducer from "../redux/dashboardSlice";
import parkingSpaceReducer from "../redux/parkingSpaceSlice";
import bookingReducer from "../redux/bookingSlice";
import vehicleReducer from "../redux/vehicleSlice";
import societyReducer from "../redux/societySlice";
import adminReducer from "../redux/adminSlice";
import toastReducer from "../redux/toastSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    parkingSpace: parkingSpaceReducer,
    booking: bookingReducer,
    vehicle: vehicleReducer,
    society: societyReducer,
    admin: adminReducer,
    toast: toastReducer,
  },
});

export default store;
