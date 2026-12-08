import { useMediaQuery } from "@/shared/lib/mediaQuery";
import { ScrollShadow, Typography } from "@heroui/react";
import ThemeSettings from "./components/ThemeSettings";
import AboutSettings from "./components/AboutSettings";
import IntegrationSettings from "./components/IntegrationSettings";
import DeviceSettings from "./components/DeviceSettings";

export default function Page() {
  const { isMobile } = useMediaQuery();
  return (
    <main className="h-full">
      <ScrollShadow className="h-full">
        <div className={`grid max-w-5xl pb-4 ${isMobile ? "gap-5" : "gap-6"}`}>
          <Typography type="h1" className={`text-2xl font-bold ${isMobile ? "hidden" : "block"}`}>
            Настройки
          </Typography>

          <div className={`grid items-start ${isMobile ? "gap-5" : "grid-cols-2 gap-6"}`}>
            <div className="@container">
              <ThemeSettings />
            </div>
            <DeviceSettings />
            <IntegrationSettings />
            <AboutSettings />
          </div>
        </div>
      </ScrollShadow>
    </main>
  );
}
