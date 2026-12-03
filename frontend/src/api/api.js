import axios from "axios";

const TOKEN_KEY = "pms_auth_token";
const USER_KEY = "pms_auth_user";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor: attach Bearer token and handle FormData headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Let browser set multipart boundary automatically when sending FormData
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: normalize errors and handle expired/unauthorized sessions
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ECONNABORTED") {
      error.friendlyMessage = "Request timed out. Please check if the backend server is running.";
      return Promise.reject(error);
    }

    if (!error.response) {
      error.friendlyMessage = "Network error. Please check your connection or backend server.";
      return Promise.reject(error);
    }

    const { status, data } = error.response;

    if (status === 401) {
      // Clear local session if token is invalid or expired (except on login attempt)
      const requestUrl = error.config?.url || "";
      if (!requestUrl.includes("/login")) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
      error.friendlyMessage = data?.message || "Your session has expired. Please log in again.";
    } else if (status === 403) {
      error.friendlyMessage = data?.message || "You do not have permission to perform this action.";
    } else if (status === 404) {
      error.friendlyMessage = data?.message || "Requested resource was not found.";
    } else if (status === 422 || status === 400) {
      const validationErrors = data?.errors;
      if (validationErrors && typeof validationErrors === "object") {
        const firstField = Object.keys(validationErrors)[0];
        const firstError = validationErrors[firstField]?.[0];
        error.friendlyMessage = firstError || data?.message || "Validation failed.";
      } else {
        error.friendlyMessage = data?.message || "Invalid input provided.";
      }
    } else if (status >= 500) {
      error.friendlyMessage = "Server error. Please try again later.";
    } else {
      error.friendlyMessage = data?.message || "Something went wrong.";
    }

    return Promise.reject(error);
  }
);

export default api;
