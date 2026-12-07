import { act, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useInitializeDevice } from "@/app/hooks/useInitializeDevice";
import { useApplyTheme } from "@/app/hooks/useApplyTheme";
import { useDeviceStore } from "@/app/store/device.store";
import { useSettingsStore } from "@/pages/settings/store/settings/settings.store";

const mocks = vi.hoisted(() => ({ hasNativeStorage: vi.fn(), restore: vi.fn() }));
vi.mock("@/app/adapters/device.adapter", () => ({
  hasNativeDeviceStorage: mocks.hasNativeStorage,
  restoreNativeDevice: mocks.restore,
}));
let root: Root;
let container: HTMLDivElement;
const device = { userId: "me", token: "token", shareCode: "ABC123" };
beforeEach(() => {
  mocks.hasNativeStorage.mockReset().mockReturnValue(false);
  mocks.restore.mockReset().mockResolvedValue(null);
  useDeviceStore.setState({ device: null });
  useSettingsStore.setState({ theme: "dark" });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  document.documentElement.classList.remove("dark");
  document.documentElement.style.colorScheme = "";
});
function DeviceHarness() {
  const { device, restoring } = useInitializeDevice();
  return <span>{device ? "ready" : restoring ? "loading" : "welcome"}</span>;
}
function ThemeHarness() {
  useApplyTheme();
  return null;
}
it("shows the welcome screen without creating an ID on the web", async () => {
  await act(async () => root.render(<StrictMode><DeviceHarness /></StrictMode>));
  expect(mocks.restore).not.toHaveBeenCalled();
  expect(container.textContent).toBe("welcome");
  expect(useDeviceStore.getState().device).toBeNull();
});
it("uses an existing device and shows a choice if it is cleared", async () => {
  mocks.hasNativeStorage.mockReturnValue(true);
  useDeviceStore.setState({ device });
  await act(async () => root.render(<DeviceHarness />));
  expect(mocks.restore).not.toHaveBeenCalled();
  expect(container.textContent).toBe("ready");

  await act(async () => useDeviceStore.getState().actions.setDevice(null));
  expect(container.textContent).toBe("welcome");
  expect(mocks.restore).not.toHaveBeenCalled();
});
it("restores and persists an existing Android credential under StrictMode", async () => {
  mocks.hasNativeStorage.mockReturnValue(true);
  mocks.restore.mockResolvedValue(device);
  await act(async () => root.render(<StrictMode><DeviceHarness /></StrictMode>));
  expect(container.textContent).toBe("ready");
  expect(JSON.parse(localStorage.getItem("device-store")!).state.device).toEqual(device);
});
it("shows the welcome screen on older Android versions without native restore", async () => {
  mocks.hasNativeStorage.mockReturnValue(true);
  mocks.restore.mockRejectedValue(new Error("Not implemented"));
  await act(async () => root.render(<DeviceHarness />));
  expect(container.textContent).toBe("welcome");
  expect(useDeviceStore.getState().device).toBeNull();
});
it("applies theme changes and removes the system preference listener on unmount", async () => {
  let listener: (() => void) | undefined;
  const media = {
    matches: true,
    addEventListener: vi.fn((_event, callback) => { listener = callback; }),
    removeEventListener: vi.fn(),
  };
  vi.spyOn(window, "matchMedia").mockReturnValue(media as unknown as MediaQueryList);
  await act(async () => root.render(<ThemeHarness />));
  expect(document.documentElement.classList.contains("dark")).toBe(true);
  await act(async () => useSettingsStore.getState().actions.setTheme("light"));
  expect(document.documentElement.style.colorScheme).toBe("light");
  await act(async () => useSettingsStore.getState().actions.setTheme("system"));
  expect(document.documentElement.style.colorScheme).toBe("dark");
  media.matches = false;
  listener!();
  expect(document.documentElement.style.colorScheme).toBe("light");
  await act(async () => root.render(null));
  expect(media.removeEventListener).toHaveBeenLastCalledWith("change", listener);
});
