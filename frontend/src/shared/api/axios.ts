import axios from "axios";
import type { AxiosRequestConfig } from "axios";
import { useDeviceStore } from "@/app/store/device.store";

export const API_URL =
  import.meta.env.VITE_API_URL ?? "https://grafic-seven.vercel.app/";

export const http = axios.create({ baseURL: API_URL, timeout: 15_000 });

export function request<T>(config: AxiosRequestConfig): Promise<T> {
  // The response interceptor unwraps AxiosResponse to the API body.
  return http.request<unknown, unknown>(config) as Promise<T>;
}

http.interceptors.request.use((config) => {
  const token = useDeviceStore.getState().device?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let attemptedLocalRecovery = false;

http.interceptors.response.use(
  (response) => response.data,
  (error: unknown) => {
    if (import.meta.env.DEV && !attemptedLocalRecovery && axios.isAxiosError(error) && error.response?.status === 401 && error.config) {
      const { device, actions } = useDeviceStore.getState();
      const url = http.getUri(error.config);
      if (device && error.config.headers.get("Authorization") === `Bearer ${device.token}` && URL.canParse(url)) {
        const { hostname } = new URL(url);
        if (["localhost", "127.0.0.1", "[::1]"].includes(hostname)) {
          // Reset a stale local token without replaying the failed request.
          attemptedLocalRecovery = true;
          actions.setDevice(null);
        }
      }
    }
    return Promise.reject(error);
  },
);
