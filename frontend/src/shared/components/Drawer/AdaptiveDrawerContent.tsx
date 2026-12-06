import { useMediaQuery } from "@/shared/lib/mediaQuery";
import { Drawer } from "@heroui/react";
import type { ComponentProps } from "react";

type AdaptiveDrawerContentProps = Pick<
  ComponentProps<typeof Drawer.Content>,
  "children" | "className"
>;

export default function AdaptiveDrawerContent({
  children,
  className = "",
}: AdaptiveDrawerContentProps) {
  const { isDesktop } = useMediaQuery();

  return (
    <Drawer.Content
      placement={isDesktop ? "right" : "bottom"}
      className={`adaptive-drawer ${className}`}
    >
      {children}
    </Drawer.Content>
  );
}
