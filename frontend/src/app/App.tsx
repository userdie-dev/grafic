import { RouterProvider } from "react-router";
import { router } from "./router/router";
import { useInitializeDevice } from "./hooks/useInitializeDevice";
import { useApplyTheme } from "./hooks/useApplyTheme";
import { useInitializeUpdater } from "./hooks/useInitializeUpdater";

export default function App() {
  useInitializeDevice();
  useApplyTheme();
  useInitializeUpdater();

  return <RouterProvider router={router} />;
}
