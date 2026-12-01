import { RouterProvider } from "react-router";
import { router } from "./router/router";
import { useInitializeDevice } from "./hooks/useInitializeDevice";
import { useApplyTheme } from "./hooks/useApplyTheme";

export default function App() {
  useInitializeDevice();
  useApplyTheme();

  return <RouterProvider router={router} />;
}
