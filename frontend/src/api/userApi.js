import { apiRequest } from "./client";
import { normalizePagination } from "./normalizers";

export function getMyProfile(signal) {
  return apiRequest("/api/users/me", {
    method: "GET",
    signal,
    skipAuthReset: true,
  });
}

export async function getAllUsers(page = 1, signal) {
  const data = await apiRequest(`/api/users/admin/users?page=${page}`, {
    method: "GET",
    signal,
  });
  return {
    ...data,
    users: Array.isArray(data.users) ? data.users : [],
    pagination: normalizePagination(data.pagination),
  };
}

export function deleteUser(userId) {
  return apiRequest(`/api/users/admin/users/${userId}`, {
    method: "DELETE",
  });
}
