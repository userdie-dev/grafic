import { createHashRouter, Navigate } from "react-router";
import SchedulePage from "@/pages/schedule/page";
import GroupsPage from "@/pages/groups/page";
import PresetsPage from "@/pages/presets/page";
import SharedPage from "@/pages/shared/page";
import SettingsPage from "@/pages/settings/page";
import Layout from "../layout";

export { SchedulePage, GroupsPage, PresetsPage, SharedPage, SettingsPage };

export const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Navigate to="/schedule" replace /> },
      { path: "/schedule", element: <SchedulePage /> },
      { path: "/groups", element: <GroupsPage /> },
      { path: "/presets", element: <PresetsPage /> },
      { path: "/shared", element: <SharedPage /> },
      { path: "/settings", element: <SettingsPage /> },
      { path: "*", element: <Navigate to="/schedule" replace /> },
    ],
  },
]);
