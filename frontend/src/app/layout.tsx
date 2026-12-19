import { useMediaQuery } from "@/shared/lib/mediaQuery";
import Navbar from "@/shared/components/Navbar/Navbar";
import { Outlet } from "react-router";

export default function Layout() {
  const { isMobile } = useMediaQuery();
  return (
    <div className={`mx-auto flex h-full ${isMobile ? "flex-col gap-4 p-4" : "max-w-[48.5rem] flex-row-reverse gap-6 p-6 lg:max-w-[50.5rem]"}`}>
      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
        <div className={isMobile ? "h-full" : "h-full max-w-lg"}>
          <Outlet />
        </div>
      </div>

      <Navbar />
    </div>
  );
}
