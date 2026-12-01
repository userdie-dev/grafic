import Navbar from "@/shared/components/Navbar/Navbar";
import { Outlet } from "react-router";

export default function Layout() {
  return (
    <div className="p-4 flex flex-col gap-4 h-full overflow-hidden">
      <div className="flex-1 overflow-hidden">
        <Outlet />
      </div>

      <Navbar />
    </div>
  );
}
