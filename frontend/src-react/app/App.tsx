import { RouterProvider } from "react-router";
import { router } from "./router/router";
import { useInitializeDevice } from "./hooks/useInitializeDevice";
import { useApplyTheme } from "./hooks/useApplyTheme";
import { DeviceConnectingScreen } from "./components/DeviceConnectingScreen";

export default function App() {
  const isConnecting = useInitializeDevice();
  useApplyTheme();

  if (isConnecting) {
    return <DeviceConnectingScreen />;
  }

  return <RouterProvider router={router} />;
}
