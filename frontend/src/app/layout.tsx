import { useMediaQuery } from "@/shared/lib/mediaQuery";
import Navbar from "@/shared/components/Navbar/Navbar";
import { Outlet } from "react-router";

export default function Layout() {
  const { isMobile } = useMediaQuery();
  return (
    <div className={`mx-auto flex h-full max-w-[90rem] ${isMobile ? "flex-col gap-4 p-4" : "flex-row-reverse gap-6 p-6"}`}>
      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
        <Outlet />
      </div>

      <Navbar />
    </div>
  );
}
