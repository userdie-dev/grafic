import { Capacitor, registerPlugin } from "@capacitor/core";
import { linkDevice, registerDevice } from "@/shared/api/api";
import { API_URL } from "@/shared/api/axios";
import type { Device } from "@/shared/api/api.dto";

type NativeDevicePlugin = {
  device(options: { url: string; device: Device | null }): Promise<Device>;
  getStoredDevice(): Promise<{ device: Device | null }>;
};

const nativeDevice = registerPlugin<NativeDevicePlugin>("ShiftSync");

export const hasNativeDeviceStorage = () => {
  const platform = Capacitor.getPlatform();
  return (platform === "android" || platform === "ios") && Capacitor.isPluginAvailable("ShiftSync");
};

const nativeOptions = (device: Device | null) => ({
  url: new URL(API_URL, window.location.origin).href,
  device,
});

export const restoreNativeDevice = async () => {
  const { device } = await nativeDevice.getStoredDevice();
  return device;
};

export const registerDeviceForPlatform = async (previous: Device | null = null) => {
  if (hasNativeDeviceStorage()) {
    return nativeDevice.device(nativeOptions(previous));
  }
  return registerDevice();
};

export const linkDeviceForPlatform = async (code: string) => {
  const device = await linkDevice(code);
  if (hasNativeDeviceStorage()) {
    // Keep the redeemed credential even if the optional native backup cannot be written.
    await nativeDevice.device(nativeOptions(device)).catch(() => {});
  }
  return device;
};
