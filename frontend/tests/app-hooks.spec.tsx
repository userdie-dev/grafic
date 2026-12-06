import { act, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useInitializeDevice } from "@/app/hooks/useInitializeDevice";
import { useApplyTheme } from "@/app/hooks/useApplyTheme";
import { useDeviceStore } from "@/app/store/device.store";
import { useSettingsStore } from "@/pages/settings/store/settings/settings.store";

const mocks = vi.hoisted(() => ({ register: vi.fn(), danger: vi.fn() }));
vi.mock("@/app/adapters/device.adapter", () => ({ registerDeviceForPlatform: mocks.register }));
vi.mock("@heroui/react", () => ({ toast: { danger: mocks.danger } }));
let root: Root;
let container: HTMLDivElement;
const device = { userId: "me", token: "token", shareCode: "ABC123" };
beforeEach(() => {
  mocks.register.mockReset().mockResolvedValue(device);
  mocks.danger.mockReset();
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
  const loading = useInitializeDevice();
  return <span>{loading ? "loading" : "ready"}</span>;
}
function ThemeHarness() {
  useApplyTheme();
  return null;
}
it("registers once under StrictMode and persists the returned device", async () => {
  await act(async () => root.render(<StrictMode><DeviceHarness /></StrictMode>));
  expect(mocks.register).toHaveBeenCalledTimes(1);
  expect(useDeviceStore.getState().device).toEqual(device);
  expect(container.textContent).toBe("ready");
  expect(JSON.parse(localStorage.getItem("device-store")!).state.device).toEqual(device);
});
it("uses an existing device without registering again", async () => {
  useDeviceStore.setState({ device });
  await act(async () => root.render(<DeviceHarness />));
  expect(mocks.register).not.toHaveBeenCalled();
  expect(container.textContent).toBe("ready");
});
it("registers again if the device that it registered is subsequently cleared", async () => {
  await act(async () => root.render(<DeviceHarness />));
  expect(mocks.register).toHaveBeenCalledTimes(1);

  await act(async () => useDeviceStore.getState().actions.setDevice(null));
  expect(mocks.register).toHaveBeenCalledTimes(2);
  expect(container.textContent).toBe("ready");
});
it.each([new Error("offline"), "unknown"])("reports registration failures", async (error) => {
  mocks.register.mockRejectedValue(error);
  await act(async () => root.render(<DeviceHarness />));
  expect(mocks.danger).toHaveBeenCalledWith(error instanceof Error ? "offline" : "Не удалось сгенерировать ID устройства. Попробуйте ещё раз.");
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
