import { beforeEach, expect, it, vi } from "vitest";
import { registerDeviceForPlatform } from "@/app/adapters/device.adapter";

const mocks = vi.hoisted(() => ({ platform: vi.fn(), available: vi.fn(), native: vi.fn(), web: vi.fn() }));
vi.mock("@capacitor/core", () => ({
  Capacitor: { getPlatform: mocks.platform, isPluginAvailable: mocks.available },
  registerPlugin: () => ({ device: mocks.native }),
}));
vi.mock("@/shared/api/api", () => ({ registerDevice: mocks.web }));
vi.mock("@/shared/api/axios", () => ({ API_URL: "https://example.test" }));
const device = { userId: "me", token: "token", shareCode: "ABC123" };
beforeEach(() => {
  mocks.platform.mockReset().mockReturnValue("web");
  mocks.available.mockReset().mockReturnValue(true);
  mocks.native.mockReset().mockResolvedValue(device);
  mocks.web.mockReset().mockResolvedValue(device);
});
it.each(["android", "ios"])("uses native registration on %s", async (platform) => {
  mocks.platform.mockReturnValue(platform);
  expect(await registerDeviceForPlatform(device)).toEqual(device);
  expect(mocks.native).toHaveBeenCalledWith({ url: "https://example.test/", device });
  expect(mocks.web).not.toHaveBeenCalled();
});
it.each(["web", "android"])("falls back to HTTP without an available native plugin on %s", async (platform) => {
  mocks.platform.mockReturnValue(platform);
  mocks.available.mockReturnValue(false);
  expect(await registerDeviceForPlatform()).toEqual(device);
  expect(mocks.web).toHaveBeenCalledTimes(1);
  expect(mocks.native).not.toHaveBeenCalled();
});
