import type { DeviceStore } from "./types";

export const getDeviceSelector = (state: DeviceStore) => state.device;

export const deviceActionsSelector = (state: DeviceStore) => state.actions;
