import Navbar from "@/shared/components/Navbar/Navbar";
import { useMediaQuery } from "@/shared/lib/mediaQuery";
import { Outlet } from "react-router";

export default function Layout() {
  const { isMobile } = useMediaQuery();

  return (
    <div
      className={`p-4 flex gap-4 h-full overflow-hidden ${isMobile ? "flex-col" : "flex-row-reverse"}`}
    >
      <div className="flex-1 overflow-hidden">
        <Outlet />
      </div>

      <Navbar />
    </div>
  );
}
