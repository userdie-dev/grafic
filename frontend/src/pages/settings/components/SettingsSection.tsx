import { useMediaQuery } from "@/shared/lib/mediaQuery";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Typography } from "@heroui/react";

export function SettingsSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { isMobile } = useMediaQuery();
  return (
    <section>
      <Typography type="h2" className={`mb-2 font-semibold ${isMobile ? "px-3 text-sm text-muted" : "px-0 text-base text-foreground"}`}>
        {title}
      </Typography>
      <div className={`divide-y divide-muted/20 overflow-hidden bg-surface shadow-sm ${isMobile ? "rounded-3xl p-1.5" : "rounded-2xl border border-border p-2"}`}>
        {children}
      </div>
    </section>
  );
}

type RowProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: LucideIcon;
  tint: string;
  title: string;
};

export function SettingsRow({
  icon: Icon,
  tint,
  title,
  children,
  className = "",
  ...props
}: RowProps) {
  const { isMobile } = useMediaQuery();
  return (
    <button
      type="button"
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left
        focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent
        active:bg-surface-secondary ${isMobile ? "" : "hover:bg-surface-secondary"} motion-safe:transition-colors ${className}`}
      {...props}
    >
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${tint}`}
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1 text-base font-semibold leading-tight">
        {title}
      </span>
      {children}
    </button>
  );
}
