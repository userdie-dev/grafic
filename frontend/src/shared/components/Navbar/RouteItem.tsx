import { LucideIcon } from "lucide-react";
import { NavLink } from "react-router";

export type RouteItemProps = {
  title: string;
  path: string;
  icon: LucideIcon;
};

export default function RouteItem({ title, path, icon: Icon }: RouteItemProps) {
  return (
    <NavLink
      to={path}
      className={({ isActive }) =>
        `flex flex-col gap-0.5 items-center ${
          isActive ? "text-primary" : "text-gray-500"
        }`
      }
    >
      <Icon size={26} />

      <p className="text-[12px]">{title}</p>
    </NavLink>
  );
}
