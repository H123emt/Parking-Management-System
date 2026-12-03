import api from "../api/api";
import * as settingsApi from "../api/settingsApi";

export const updateProfile = async (payload) => {
  const response = await api.put(settingsApi.UPDATE_PROFILE, payload);
  return response.data;
};

export const updatePassword = async (payload) => {
  const response = await api.put(settingsApi.UPDATE_PASSWORD, payload);
  return response.data;
};

export const deleteAccount = async (payload) => {
  const response = await api.delete(settingsApi.DELETE_ACCOUNT, { data: payload });
  return response.data;
};
