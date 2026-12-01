import { useDeviceStore } from "./device.store";
import { deviceActionsSelector, getDeviceSelector } from "./selectors";
import type { DeviceStore } from "./types";

export const useGetDevice = (): DeviceStore["device"] =>
  useDeviceStore(getDeviceSelector);

export const useDeviceActions = (): DeviceStore["actions"] =>
  useDeviceStore(deviceActionsSelector);
