import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DeviceStore } from "./types";

export const useDeviceStore = create<DeviceStore>()(
  persist(
    (set) => ({
      device: null,
      actions: {
        setDevice: (device) => set({ device }),
      },
    }),
    { name: "device-store", partialize: ({ device }) => ({ device }) },
  ),
);
