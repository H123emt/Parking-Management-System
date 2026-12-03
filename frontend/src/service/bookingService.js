import api from "../api/api";
import * as bookingApi from "../api/bookingApi";

export const getBookings = async (params = {}) => {
  const response = await api.get(bookingApi.BOOKINGS, { params });
  return response.data;
};

export const getBookingById = async (id) => {
  const response = await api.get(bookingApi.BOOKING_BY_ID(id));
  return response.data;
};

export const createBooking = async (payload) => {
  const response = await api.post(bookingApi.BOOKINGS, payload);
  return response.data;
};

export const cancelBooking = async (id) => {
  const response = await api.patch(bookingApi.CANCEL_BOOKING(id));
  return response.data;
};

export const checkInBooking = async (id) => {
  const response = await api.post(bookingApi.CHECK_IN_BOOKING(id));
  return response.data;
};

export const checkOutBooking = async (id) => {
  const response = await api.post(bookingApi.CHECK_OUT_BOOKING(id));
  return response.data;
};

export const expireBooking = async (id) => {
  const response = await api.patch(bookingApi.EXPIRE_BOOKING(id));
  return response.data;
};

export const initiatePayment = async (id) => {
  const response = await api.post(bookingApi.PAY_BOOKING(id));
  return response.data;
};

export const verifyBookingPayment = async (id, payload) => {
  const response = await api.post(bookingApi.VERIFY_PAYMENT(id), payload);
  return response.data;
};

export const getBookingInvoice = async (id) => {
  const response = await api.get(bookingApi.BOOKING_INVOICE(id));
  return response.data;
};
