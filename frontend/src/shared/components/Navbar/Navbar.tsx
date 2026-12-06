import appIcon from "@/shared/assets/app-icon.png";
import { useMediaQuery } from "@/shared/lib/mediaQuery";
import { Separator, Typography } from "@heroui/react";
import RouteItem, { type RouteItemProps } from "./RouteItem";
import {
  CalendarDays,
  UsersRound,
  ListChecks,
  Share2,
  Settings,
} from "lucide-react";

export default function Navbar() {
  const { isMobile } = useMediaQuery();
  const routes: Omit<RouteItemProps, "isMobile">[] = [
    { title: "Календарь", path: "/schedule", icon: CalendarDays },
    { title: "Группы", path: "/groups", icon: UsersRound },
    { title: "Пресеты", path: "/presets", icon: ListChecks },
    { title: "Поделиться", path: "/shared", icon: Share2 },
    { title: "Настройки", path: "/settings", icon: Settings },
  ];

  return (
    <nav
      aria-label="Основная навигация"
      className={`shrink-0 ${
        isMobile
          ? "@container -mx-2 rounded-3xl border border-border bg-surface px-1 py-1.5 shadow-md shadow-black/10 dark:shadow-black/30"
          : "flex w-52 flex-col overflow-y-auto rounded-3xl bg-surface p-3 shadow-lg lg:w-60"
      }`}
    >
      {!isMobile && (
        <>
          <div className="flex items-center gap-3 px-2 pt-2 pb-4">
            <img
              src={appIcon}
              alt=""
              width={40}
              height={40}
              className="size-10 shrink-0 rounded-xl"
            />
            <Typography weight="bold">График смен</Typography>
          </div>
          <Separator isDecorative className="mb-3" />
        </>
      )}

      <ul
        className={isMobile ? "grid grid-cols-5 gap-0.5" : "flex flex-1 flex-col gap-1.5"}
      >
        {routes.map((route) => {
          const separated = !isMobile && route.path === "/settings";

          return (
            <li key={route.path} className={separated ? "mt-auto" : undefined}>
              {separated && <Separator isDecorative className="mb-3" />}
              <RouteItem {...route} isMobile={isMobile} />
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
