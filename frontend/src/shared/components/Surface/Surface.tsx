import { Surface } from "@heroui/react";
import type { ComponentProps } from "react";

type BasicSurfaceProps = ComponentProps<typeof Surface>;

export function BasicSurface({
  children,
  className = "",
  ...props
}: BasicSurfaceProps) {
  return (
    <Surface variant="default" {...props} className={`rounded-xl p-4 ${className}`}>
      {children}
    </Surface>
  );
}
