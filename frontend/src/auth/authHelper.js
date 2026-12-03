export const TOKEN_KEY = "pms_auth_token";
export const USER_KEY = "pms_auth_user";

export const ROLES = {
  ADMIN: "admin",
  SOCIETY: "society",
  USER: "user",
};

export const saveAuthSession = (token, user) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const getStoredToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getUserRole = (user = getStoredUser()) => {
  return user?.role || null;
};

export const isAuthenticated = () => {
  return Boolean(getStoredToken() && getStoredUser());
};

export const isAdmin = (user = getStoredUser()) => {
  return getUserRole(user) === ROLES.ADMIN;
};

export const isSociety = (user = getStoredUser()) => {
  return getUserRole(user) === ROLES.SOCIETY;
};

export const isRegularUser = (user = getStoredUser()) => {
  return getUserRole(user) === ROLES.USER;
};

export const hasRolePermission = (user, allowedRoles = []) => {
  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }
  const role = getUserRole(user);
  return Boolean(role && allowedRoles.includes(role));
};

export const getDefaultRouteForRole = (role) => {
  switch (role) {
    case ROLES.ADMIN:
      return "/dashboard";
    case ROLES.SOCIETY:
      return "/dashboard";
    case ROLES.USER:
      return "/dashboard";
    default:
      return "/login";
  }
};

/**
 * Extract a clean error payload (message + field errors) from an Axios error.
 */
export const extractApiError = (error, fallbackMessage = "Request failed.") => {
  const data = error?.response?.data;
  return {
    message: error?.friendlyMessage || data?.message || fallbackMessage,
    errors: data?.errors || {},
    status: error?.response?.status || null,
    raw: data || null,
  };
};
