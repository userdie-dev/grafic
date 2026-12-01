import ThemeSettings from "./components/ThemeSettings";
import AboutSettings from "./components/AboutSettings";
import IntegrationSettings from "./components/IntegrationSettings";

export default function Page() {
  return (
    <main className="h-full space-y-5 overflow-y-auto pb-4">
      <ThemeSettings />

      <IntegrationSettings />

      <AboutSettings />
    </main>
  );
}
