import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Capacitor } from "@capacitor/core";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import "./styles/index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toast } from "@heroui/react";

const queryClient = new QueryClient();

if (import.meta.env.PROD && !Capacitor.isNativePlatform()) {
  registerSW({
    onRegisterError: (error) => console.error("Не удалось зарегистрировать сервис-воркер", error),
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />

      <Toast.Provider placement="bottom" className="bottom-28 z-50" />
    </QueryClientProvider>
  </StrictMode>,
);
