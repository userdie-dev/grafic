import { Typography } from "@heroui/react";
import type { LucideIcon } from "lucide-react";
import { NavLink } from "react-router";

export type RouteItemProps = {
  title: string;
  path: string;
  icon: LucideIcon;
  isMobile: boolean;
};

export default function RouteItem({
  title,
  path,
  icon: Icon,
  isMobile,
}: RouteItemProps) {
  return (
    <NavLink
      to={path}
      className={({ isActive }) => {
        if (isMobile) {
          return `flex flex-col items-center gap-0.5 ${isActive ? "text-primary" : "text-gray-500"}`;
        }

        return `flex min-h-12 items-center gap-3 rounded-xl px-3
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)
        motion-safe:transition-colors
        ${
          isActive
            ? `relative bg-(--text-primary)/12 font-bold text-primary
                before:absolute before:inset-y-3 before:left-0 before:w-0.75
                before:rounded-full before:bg-(--text-primary)`
            : "text-muted hover:bg-surface-secondary hover:text-foreground"
        }`;
      }}
    >
      <Icon
        aria-hidden="true"
        className={`shrink-0 ${isMobile ? "size-6.5" : "size-5"}`}
      />

      <Typography
        className={`leading-normal text-inherit ${isMobile ? "text-xs" : "text-sm"}`}
      >
        {title}
      </Typography>
    </NavLink>
  );
}
