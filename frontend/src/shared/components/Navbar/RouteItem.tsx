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
      aria-label={isMobile ? title : undefined}
      className={({ isActive }) => {
        if (isMobile) {
          return `flex h-full min-h-13 flex-col items-center justify-center gap-1 rounded-2xl
          py-1 text-center
          focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--text-primary)
          motion-safe:transition-colors
          ${
            isActive
              ? "bg-(--text-primary)/20 text-primary app-light:bg-accent app-light:text-accent-foreground app-light:focus-visible:outline-foreground"
              : "text-muted active:bg-surface-secondary app-light:text-background app-light:focus-visible:outline-background app-light:active:bg-background/10"
          }`;
        }

        return `flex min-h-11 items-center gap-3 rounded-xl px-3
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary) app-light:focus-visible:outline-background
        motion-safe:transition-colors
        ${
          isActive
            ? `relative bg-(--text-primary)/20 font-bold text-primary app-light:bg-background/10 app-light:text-background
                before:absolute before:inset-y-3 before:left-0 before:w-0.75
                before:rounded-full before:bg-(--text-primary) app-light:before:bg-accent`
            : "text-muted hover:bg-surface-secondary hover:text-foreground app-light:text-background app-light:hover:bg-background/10 app-light:hover:text-background"
        }`;
      }}
    >
      {({ isActive }) => (
        <>
          <Icon
            aria-hidden="true"
            className={`shrink-0 ${
              isMobile
                ? `size-6 ${isActive ? "stroke-[2.2]" : "stroke-[1.8]"}`
                : "size-5"
            }`}
          />

          {!isMobile && (
            <Typography className="text-inherit text-sm leading-normal">
              {title}
            </Typography>
          )}
        </>
      )}
    </NavLink>
  );
}
