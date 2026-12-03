import api from "../api/api";
import * as dashboardApi from "../api/dashboardApi";

export const getDashboard = async () => {
  const response = await api.get(dashboardApi.GET_DASHBOARD);
  return response.data;
};
