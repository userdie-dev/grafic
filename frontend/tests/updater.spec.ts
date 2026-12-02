import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  native: vi.fn(),
  get: vi.fn(),
  ready: vi.fn(),
  download: vi.fn(),
  set: vi.fn(),
  list: vi.fn(),
  current: vi.fn(),
  remove: vi.fn(),
  success: vi.fn(),
  danger: vi.fn(),
}));

vi.mock("@capacitor/core", () => ({
  Capacitor: {
    isNativePlatform: mocks.native,
    getPlatform: () => "android",
    isPluginAvailable: () => false,
  },
  CapacitorHttp: { get: mocks.get },
  registerPlugin: () => ({}),
}));
vi.mock("@capgo/capacitor-updater", () => ({
  CapacitorUpdater: {
    notifyAppReady: mocks.ready,
    download: mocks.download,
    set: mocks.set,
    list: mocks.list,
    current: mocks.current,
    delete: mocks.remove,
  },
}));
vi.mock("@heroui/react", () => ({
  toast: { info: vi.fn(), success: mocks.success, danger: mocks.danger },
}));

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.stubGlobal("__BUILD_ID__", "installed");
  vi.stubGlobal("__APP_VERSION__", "0.9.1");
  localStorage.clear();
  mocks.native.mockReturnValue(true);
  mocks.ready.mockResolvedValue(undefined);
  mocks.list.mockResolvedValue({ bundles: [{ id: "old" }, { id: "current" }] });
  mocks.current.mockResolvedValue({ bundle: { id: "current" } });
  mocks.remove.mockResolvedValue(undefined);
  mocks.download.mockResolvedValue({ id: "new" });
  mocks.set.mockResolvedValue(undefined);
});

describe("OTA updater", () => {
  it("does not use the native updater in a browser", async () => {
    mocks.native.mockReturnValue(false);
    const { initUpdater } = await import("../src/app/services/updater");
    await initUpdater();
    expect(mocks.ready).not.toHaveBeenCalled();
    expect(mocks.get).not.toHaveBeenCalled();
  });

  it("confirms readiness and checks once when initialization repeats", async () => {
    mocks.get.mockResolvedValue({ status: 200, data: { build: "installed" } });
    const { initUpdater } = await import("../src/app/services/updater");
    await Promise.all([initUpdater(), initUpdater()]);
    expect(mocks.ready).toHaveBeenCalledTimes(1);
    expect(mocks.get).toHaveBeenCalledTimes(1);
    expect(mocks.download).not.toHaveBeenCalled();
  });

  it("downloads a compatible bundle with its checksum and applies it", async () => {
    mocks.get.mockResolvedValue({ status: 200, data: {
      build: "next", url: "https://example.com/dist.zip", checksum: "sha256", minAndroidSdk: 24,
    } });
    const { checkForUpdates } = await import("../src/app/services/updater");
    expect(await checkForUpdates()).toBe("updating");
    expect(mocks.download).toHaveBeenCalledWith({
      url: "https://example.com/dist.zip", version: "next", checksum: "sha256",
    });
    expect(mocks.remove).toHaveBeenCalledWith({ id: "old" });
    expect(mocks.set).toHaveBeenCalledWith({ id: "new" });
    expect(localStorage.getItem("grafic.updatingTo")).toBe("next");
  });

  it("rejects an incompatible Android bundle", async () => {
    mocks.get.mockResolvedValue({ status: 200, data: { build: "next", minAndroidSdk: 35 } });
    const { checkForUpdates } = await import("../src/app/services/updater");
    expect(await checkForUpdates({ manual: true })).toBe("incompatible");
    expect(mocks.download).not.toHaveBeenCalled();
    expect(mocks.danger).toHaveBeenCalled();
  });

  it("reports a failed manual check without applying a bundle", async () => {
    mocks.get.mockRejectedValue(new Error("offline"));
    const { checkForUpdates } = await import("../src/app/services/updater");
    expect(await checkForUpdates({ manual: true })).toBe("error");
    expect(mocks.danger).toHaveBeenCalled();
    expect(mocks.set).not.toHaveBeenCalled();
  });
});
