import api from "../api/api";
import * as parkingSpaceApi from "../api/parkingSpaceApi";

export const getActiveCities = async () => {
  const response = await api.get(parkingSpaceApi.GET_CITIES);
  return response.data;
};

export const browseParkingSpaces = async (params = {}) => {
  const response = await api.get(parkingSpaceApi.BROWSE_SLOTS, { params });
  return response.data;
};

export const getParkingSpaces = async (params = {}) => {
  const response = await api.get(parkingSpaceApi.SLOTS, { params });
  return response.data;
};

export const getParkingSpaceById = async (id) => {
  const response = await api.get(parkingSpaceApi.SLOT_BY_ID(id));
  return response.data;
};

export const createParkingSpace = async (payload) => {
  const response = await api.post(parkingSpaceApi.SLOTS, payload);
  return response.data;
};

export const updateParkingSpace = async (id, payload) => {
  const response = await api.put(parkingSpaceApi.SLOT_BY_ID(id), payload);
  return response.data;
};

export const deleteParkingSpace = async (id) => {
  const response = await api.delete(parkingSpaceApi.SLOT_BY_ID(id));
  return response.data;
};

export const toggleParkingSpaceStatus = async (id) => {
  const response = await api.patch(parkingSpaceApi.TOGGLE_SLOT_STATUS(id));
  return response.data;
};
