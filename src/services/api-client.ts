import axios, { AxiosInstance, AxiosError } from "axios";
import type { ApiResponse } from "@/types/api.types";
import { isDemoActive, getMockResponse } from "@/lib/demo-mode";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Demo mode interceptor — short-circuits every request when demo is active
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined" && isDemoActive()) {
      const url = config.url ?? "";
      const method = config.method ?? "GET";
      const mock = getMockResponse(url, method);
      // Axios adapter trick: reject with a special "demo" error that
      // we catch in the response interceptor below and turn into success
      if (mock !== null) {
        const err: AxiosError & { isDemoMock?: boolean; mockData?: unknown } =
          new axios.Cancel("demo") as AxiosError & { isDemoMock?: boolean; mockData?: unknown };
        err.isDemoMock = true;
        err.mockData = mock;
        return Promise.reject(err);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError & { isDemoMock?: boolean; mockData?: unknown }) => {
    // Demo mock — surface as successful response
    if (error.isDemoMock) {
      return Promise.resolve({
        data: { success: true, data: error.mockData },
        status: 200,
        statusText: "OK",
        headers: {},
        config: {},
      });
    }

    const message =
      (error.response?.data as ApiResponse)?.error ||
      error.message ||
      "An unexpected error occurred";

    if (error.response?.status === 401) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    return Promise.reject(new Error(message));
  }
);

export async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const response = await apiClient.get<ApiResponse<T>>(url, { params });
  if (!response.data.success) throw new Error(response.data.error);
  return response.data.data as T;
}

export async function post<T>(url: string, body?: unknown): Promise<T> {
  const response = await apiClient.post<ApiResponse<T>>(url, body);
  if (!response.data.success) throw new Error(response.data.error);
  return response.data.data as T;
}

export async function put<T>(url: string, body?: unknown): Promise<T> {
  const response = await apiClient.put<ApiResponse<T>>(url, body);
  if (!response.data.success) throw new Error(response.data.error);
  return response.data.data as T;
}

export async function patch<T>(url: string, body?: unknown): Promise<T> {
  const response = await apiClient.patch<ApiResponse<T>>(url, body);
  if (!response.data.success) throw new Error(response.data.error);
  return response.data.data as T;
}

export async function del<T>(url: string): Promise<T> {
  const response = await apiClient.delete<ApiResponse<T>>(url);
  if (!response.data.success) throw new Error(response.data.error);
  return response.data.data as T;
}
