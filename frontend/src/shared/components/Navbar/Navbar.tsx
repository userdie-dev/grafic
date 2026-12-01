import RouteItem, { RouteItemProps } from "./RouteItem";
import {
  CalendarDays,
  UsersRound,
  ListChecks,
  Share2,
  Settings,
} from "lucide-react";

export default function Navbar() {
  const routes: RouteItemProps[] = [
    { title: "Календарь", path: "/schedule", icon: CalendarDays },
    { title: "Группы", path: "/groups", icon: UsersRound },
    { title: "Пресеты", path: "/presets", icon: ListChecks },
    { title: "Поделиться", path: "/shared", icon: Share2 },
    { title: "Настройки", path: "/settings", icon: Settings },
  ];

  return (
    <nav className="w-full">
      <ul className="flex gap-4 justify-between">
        {routes.map((route) => (
          <li key={route.path}>
            <RouteItem
              title={route.title}
              path={route.path}
              icon={route.icon}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}
