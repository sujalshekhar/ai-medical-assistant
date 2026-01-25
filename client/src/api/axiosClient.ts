import axios, {
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import * as Sentry from "@sentry/react";

// ✅ Create reusable Axios instance
const axiosClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// ✅ Request Interceptor — adds Bearer token
axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const token = localStorage.getItem("token");
    if (token) {
      // config.headers is now AxiosHeaders object in Axios v1+
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ✅ Response Interceptor — handle errors globally
axiosClient.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response.data,
  (error) => {
    if (error.response?.status === 429) {
      Sentry.captureException(new Error("Rate limit exceeded"), {
        extra: {
          url: error.config.url,
          method: error.config.method,
        }
      });
    }
    if (error.response?.status === 401 && !error.config.url?.endsWith('/login')) {
      Sentry.captureMessage("Unauthorized — token might have expired", "warning");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default axiosClient;