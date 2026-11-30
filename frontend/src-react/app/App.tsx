import { RouterProvider } from "react-router";
import { router } from "./router/router";
import { useEffect } from "react";
import { useGetTheme } from "@/pages/settings/store/settings.hooks";

export default function App() {
  const theme = useGetTheme();

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
      document.documentElement.style.colorScheme = dark ? "dark" : "light";
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  return <RouterProvider router={router} />;
}
