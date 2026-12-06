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
          return `flex h-full min-h-13 flex-col items-center justify-center gap-1 rounded-2xl
          py-1 text-center
          focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--text-primary)
          motion-safe:transition-colors
          ${
            isActive
              ? "bg-(--text-primary)/10 text-primary inset-ring-1 inset-ring-(--text-primary)/40"
              : "text-muted active:bg-surface-secondary"
          }`;
        }

        return `flex min-h-11 items-center gap-3 rounded-xl px-3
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
      {({ isActive }) => (
        <>
          <Icon
            aria-hidden="true"
            className={`shrink-0 ${
              isMobile
                ? `size-5.5 ${isActive ? "stroke-[2.2]" : "stroke-[1.8]"}`
                : "size-5"
            }`}
          />

          <Typography
            className={`text-inherit ${
              isMobile
                ? `wrap-anywhere text-[clamp(0.625rem,3.3cqi,0.75rem)] leading-tight tracking-tight
                  ${isActive ? "font-bold" : "font-semibold"}`
                : "text-sm leading-normal"
            }`}
          >
            {title}
          </Typography>
        </>
      )}
    </NavLink>
  );
}
