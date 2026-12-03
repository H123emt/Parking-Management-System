import api from "../api/api";
import * as societyApi from "../api/societyApi";

export const getSocietyProfile = async () => {
  const response = await api.get(societyApi.SOCIETY_PROFILE);
  return response.data;
};

export const updateSocietyProfile = async (payload) => {
  // POST is supported by Laravel for multipart/form-data file uploads
  const response = await api.post(societyApi.SOCIETY_PROFILE, payload);
  return response.data;
};

export const updateSocietyPaymentDetails = async (payload) => {
  const response = await api.put(societyApi.SOCIETY_PAYMENT_DETAILS, payload);
  return response.data;
};
