import api from "../api/api";
import * as vehicleApi from "../api/vehicleApi";

export const getVehicles = async () => {
  const response = await api.get(vehicleApi.VEHICLES);
  return response.data;
};

export const getVehicleById = async (id) => {
  const response = await api.get(vehicleApi.VEHICLE_BY_ID(id));
  return response.data;
};

export const createVehicle = async (payload) => {
  const response = await api.post(vehicleApi.VEHICLES, payload);
  return response.data;
};

export const updateVehicle = async (id, payload) => {
  const response = await api.put(vehicleApi.VEHICLE_BY_ID(id), payload);
  return response.data;
};

export const deleteVehicle = async (id) => {
  const response = await api.delete(vehicleApi.VEHICLE_BY_ID(id));
  return response.data;
};
