export const ADMIN_USERS = "/admin/users";
export const UPDATE_USER_ROLE = (id) => `/admin/users/${id}/role`;
export const TOGGLE_USER_STATUS = (id) => `/admin/users/${id}/toggle-status`;
export const DELETE_USER = (id) => `/admin/users/${id}`;

export const ADMIN_SOCIETIES = "/admin/societies";
export const ADMIN_SOCIETY_BY_ID = (id) => `/admin/societies/${id}`;
export const UPDATE_SOCIETY_STATUS = (id) => `/admin/societies/${id}/status`;
