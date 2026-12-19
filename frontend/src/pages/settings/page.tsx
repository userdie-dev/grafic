import { ScrollShadow } from "@heroui/react";
import ThemeSettings from "./components/ThemeSettings";
import AboutSettings from "./components/AboutSettings";
import IntegrationSettings from "./components/IntegrationSettings";
import DeviceSettings from "./components/DeviceSettings";

export default function Page() {
  return (
    <main className="h-full">
      <ScrollShadow className="h-full">
        <div className="grid items-start gap-5 pb-4">
          <div className="@container">
            <ThemeSettings />
          </div>
          <DeviceSettings />
          <IntegrationSettings />
          <AboutSettings />
        </div>
      </ScrollShadow>
    </main>
  );
}
