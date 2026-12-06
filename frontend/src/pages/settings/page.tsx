import { useMediaQuery } from "@/shared/lib/mediaQuery";
import { Typography } from "@heroui/react";
import ThemeSettings from "./components/ThemeSettings";
import AboutSettings from "./components/AboutSettings";
import IntegrationSettings from "./components/IntegrationSettings";

export default function Page() {
  const { isMobile } = useMediaQuery();
  return (
    <main className="@container h-full overflow-y-auto">
      <div className={`grid max-w-5xl pb-4 ${isMobile ? "gap-5" : "gap-6"}`}>
        <Typography type="h1" className={`text-2xl font-bold ${isMobile ? "hidden" : "block"}`}>
          Настройки
        </Typography>

        <ThemeSettings />

        <div className={`grid items-start @2xl:grid-cols-2 ${isMobile ? "gap-5" : "gap-6"}`}>
          <IntegrationSettings />
          <AboutSettings />
        </div>
      </div>
    </main>
  );
}
