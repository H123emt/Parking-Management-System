export const BOOKINGS = "/bookings";
export const BOOKING_BY_ID = (id) => `/bookings/${id}`;
export const CANCEL_BOOKING = (id) => `/bookings/${id}/cancel`;
export const CHECK_IN_BOOKING = (id) => `/bookings/${id}/check-in`;
export const CHECK_OUT_BOOKING = (id) => `/bookings/${id}/check-out`;
export const EXPIRE_BOOKING = (id) => `/bookings/${id}/expire`;
export const PAY_BOOKING = (id) => `/bookings/${id}/pay`;
export const VERIFY_PAYMENT = (id) => `/bookings/${id}/verify-payment`;
export const BOOKING_INVOICE = (id) => `/bookings/${id}/invoice`;
