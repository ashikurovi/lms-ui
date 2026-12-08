"use client";

export const API_BASE_URL = "https://api.bimbuildbd.com";

export interface ApiResponse<T = unknown> {
  statusCode: number;
  message?: string;
  data?: T;
  user?: T;
  error?: string;
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("bim_access_token");
}

export function setAuthToken(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("bim_access_token", token);
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("bim_access_token");
  localStorage.removeItem("bim_user_role");
  localStorage.removeItem("bim_user_name");
  localStorage.removeItem("bim_user_email");
  localStorage.removeItem("bim_user_id");
}

export function clearAuthToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("bim_access_token");
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  let body = options.body;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const isBlob = typeof Blob !== "undefined" && body instanceof Blob;

  if (body !== undefined && body !== null && typeof body === "object" && !isFormData && !isBlob) {
    body = JSON.stringify(body);
  }

  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint}`;

  try {
    const res = await fetch(url, {
      cache: "no-store",
      ...options,
      headers,
      body,
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      const isAuthEndpoint =
        endpoint.startsWith("/auth/login") ||
        endpoint.startsWith("/auth/verify-otp") ||
        endpoint.startsWith("/auth/send-otp");

      if (res.status === 401 && !isAuthEndpoint) {
        clearAuthToken();
      }

      const rawMessage = json.message || "An error occurred during API request";
      const friendlyMessage =
        res.status === 401 &&
        !isAuthEndpoint &&
        String(rawMessage).toLowerCase() === "unauthorized"
          ? "Your login session has expired or is invalid. Please log in again."
          : rawMessage;

      return {
        statusCode: res.status,
        message: friendlyMessage,
        error: json.error || res.statusText,
      };
    }

    const payload =
      json && typeof json === "object"
        ? "data" in json
          ? json.data
          : "user" in json
            ? json.user
            : json
        : json;

    return {
      statusCode: res.status,
      ...(typeof json === "object" && !Array.isArray(json) ? json : {}),
      data: payload as T,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Network error / API unavailable";
    return {
      statusCode: 503,
      message,
      error: "Service Unavailable",
    };
  }
}
