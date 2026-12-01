import appIcon from "@/shared/assets/app-icon.png";

export function DeviceConnectingScreen() {
  return (
    <main className="h-full flex items-center justify-center">
      <img src={appIcon} alt="" className="size-20 animate-pulse" />
    </main>
  );
}
