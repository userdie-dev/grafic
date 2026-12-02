import { Capacitor, registerPlugin } from "@capacitor/core";
import { registerDevice } from "@/shared/api/api";
import { API_URL } from "@/shared/api/axios";
import type { Device } from "@/shared/api/api.dto";

type NativeDevicePlugin = {
  device(options: { url: string; device: Device | null }): Promise<Device>;
};

const nativeDevice = registerPlugin<NativeDevicePlugin>("ShiftSync");

export const registerDeviceForPlatform = async (previous: Device | null = null) => {
  const platform = Capacitor.getPlatform();
  if ((platform === "android" || platform === "ios") && Capacitor.isPluginAvailable("ShiftSync")) {
    return nativeDevice.device({ url: new URL(API_URL, window.location.origin).href, device: previous });
  }
  return registerDevice();
};
