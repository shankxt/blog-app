import { apiRequest } from "./client";

export function registerUser({ username, email, password }) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    skipAuthReset: true,
    body: {
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password,
    },
  });
}

export function loginUser({ email, password }) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    skipAuthReset: true,
    body: {
      email: email.trim().toLowerCase(),
      password,
    },
  });
}

export function logoutUser() {
  return apiRequest("/api/auth/logout", {
    method: "POST",
    skipAuthReset: true,
  });
}
