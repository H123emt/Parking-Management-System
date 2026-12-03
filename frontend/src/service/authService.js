import api from "../api/api";
import * as authApi from "../api/authApi";

export const login = async (credentials) => {
  const response = await api.post(authApi.LOGIN, {
    ...credentials,
    device_name: credentials.device_name || "web-browser",
  });
  return response.data;
};

export const register = async (payload) => {
  const response = await api.post(authApi.REGISTER, payload);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get(authApi.GET_USER);
  return response.data;
};

export const logout = async () => {
  const response = await api.post(authApi.LOGOUT);
  return response.data;
};
