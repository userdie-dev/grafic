import axios from "axios";
import { useDeviceStore } from "@/app/store/device.store";

export const API_URL =
  import.meta.env.VITE_API_URL ?? "https://grafic-seven.vercel.app/";

export const http = axios.create({ baseURL: API_URL, timeout: 15_000 });

http.interceptors.request.use((config) => {
  const token = useDeviceStore.getState().device?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use((response) => response.data);
