const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export class ApiError extends Error {
  constructor({ status, message, isNetworkError = false, data = null }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isNetworkError = isNetworkError;
    this.data = data;
  }
}

function getFallbackErrorMessage(status) {
  if (status === 400) return "The request could not be processed. Please check your input.";
  if (status === 401) return "Your session has expired or you are not signed in.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "The requested resource was not found.";
  if (status >= 500) return "Something went wrong on the server. Please try again shortly.";
  return "Request failed. Please try again.";
}

export async function apiRequest(path, options = {}) {
  const {
    body,
    headers = {},
    skipAuthReset = false,
    signal,
    method = "GET",
    ...rest
  } = options;

  const finalHeaders = { ...headers };
  let serializedBody;

  if (body !== undefined) {
    if (!finalHeaders["Content-Type"]) {
      finalHeaders["Content-Type"] = "application/json";
    }
    serializedBody = typeof body === "string" ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: serializedBody,
      credentials: "include",
      signal,
      ...rest,
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw err;
    }
    throw new ApiError({
      status: 0,
      message: "Unable to reach the server. Please verify the backend is running and check your connection.",
      isNetworkError: true,
    });
  }

  const rawText = await response.text();
  let data = null;

  if (rawText && rawText.trim().length > 0) {
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json") || rawText.trim().startsWith("{") || rawText.trim().startsWith("[")) {
      try {
        data = JSON.parse(rawText);
      } catch {
        data = null;
      }
    }
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuthReset && typeof unauthorizedHandler === "function") {
      unauthorizedHandler();
    }

    const safeMessage =
      response.status >= 500
        ? getFallbackErrorMessage(response.status)
        : (data && typeof data.message === "string" && data.message.trim()) ||
          getFallbackErrorMessage(response.status);

    throw new ApiError({
      status: response.status,
      message: safeMessage,
      data,
    });
  }

  return data ?? { success: true };
}
