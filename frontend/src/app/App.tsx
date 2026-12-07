import { RouterProvider } from "react-router";
import { router } from "./router/router";
import { useInitializeDevice } from "./hooks/useInitializeDevice";
import { useApplyTheme } from "./hooks/useApplyTheme";
import { useInitializeUpdater } from "./hooks/useInitializeUpdater";
import WelcomeScreen from "./components/WelcomeScreen";

export default function App() {
  const { device, restoring } = useInitializeDevice();
  useApplyTheme();
  useInitializeUpdater();

  if (device) return <RouterProvider router={router} />;
  if (restoring) return null;
  return <WelcomeScreen />;
}
