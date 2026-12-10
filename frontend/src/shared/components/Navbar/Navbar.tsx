import { useMediaQuery } from "@/shared/lib/mediaQuery";
import { Typography } from "@heroui/react";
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
      className={`shrink-0 app-light:border-foreground app-light:bg-foreground app-light:text-background ${
        isMobile
          ? "@container -mx-2 rounded-3xl border border-border bg-surface px-1 py-1.5 shadow-md shadow-black/10 dark:shadow-black/30"
          : "flex max-h-full w-48 flex-col self-start overflow-y-auto rounded-3xl border border-border bg-surface p-3 shadow-sm lg:w-56"
      }`}
    >
      {!isMobile && (
        <div className="mb-2 flex shrink-0 items-center gap-2.5 border-b border-border px-2 pb-3 app-light:border-background/20">
          <img
            src={`${import.meta.env.BASE_URL}app-icon.png`}
            alt=""
            width={36}
            height={36}
            className="size-9 shrink-0 rounded-xl"
          />
          <Typography weight="bold" className="app-light:text-inherit">График смен</Typography>
        </div>
      )}

      <ul
        className={isMobile ? "grid grid-cols-5 gap-0.5" : "flex flex-col gap-1"}
      >
        {routes.map((route) => {
          const separated = !isMobile && route.path === "/settings";

          return (
            <li key={route.path} className={separated ? "mt-1 border-t border-border pt-2 app-light:border-background/20" : undefined}>
              <RouteItem {...route} isMobile={isMobile} />
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
