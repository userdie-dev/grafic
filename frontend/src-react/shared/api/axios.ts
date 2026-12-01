import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL ?? "https://grafic-seven.vercel.app/";

let token = "";

export const setToken = (value: string) => {
  token = value;
};

export const http = axios.create({ baseURL: API_URL, timeout: 15_000 });

http.interceptors.request.use((config) => {
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
