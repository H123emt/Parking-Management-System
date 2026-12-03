import api from "../api/api";
import * as adminApi from "../api/adminApi";

export const getAdminUsers = async (params = {}) => {
  const response = await api.get(adminApi.ADMIN_USERS, { params });
  return response.data;
};

export const updateUserRole = async (id, role) => {
  const response = await api.patch(adminApi.UPDATE_USER_ROLE(id), { role });
  return response.data;
};

export const toggleUserStatus = async (id) => {
  const response = await api.patch(adminApi.TOGGLE_USER_STATUS(id));
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await api.delete(adminApi.DELETE_USER(id));
  return response.data;
};

export const getAdminSocieties = async (params = {}) => {
  const response = await api.get(adminApi.ADMIN_SOCIETIES, { params });
  return response.data;
};

export const getAdminSocietyById = async (id) => {
  const response = await api.get(adminApi.ADMIN_SOCIETY_BY_ID(id));
  return response.data;
};

export const updateSocietyStatus = async (id, payload) => {
  const response = await api.patch(adminApi.UPDATE_SOCIETY_STATUS(id), payload);
  return response.data;
};
