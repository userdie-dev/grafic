import type { Device } from "@/shared/api/api.dto";

export interface DeviceState {
  device: Device | null;
}

export interface DeviceActions {
  setDevice: (device: Device | null) => void;
}

export interface DeviceStore extends DeviceState {
  actions: DeviceActions;
}
