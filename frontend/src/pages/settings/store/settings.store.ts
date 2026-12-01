import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SettingsStore } from "./types";

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      theme: "dark",
      freeDays: true,
      freeHours: true,
      actions: {
        setTheme: (theme) => set({ theme }),
        setFreeDays: (freeDays) => set({ freeDays }),
        setFreeHours: (freeHours) => set({ freeHours }),
      },
    }),
    {
      name: "settings-store",
      partialize: ({ theme, freeDays, freeHours }) => ({
        theme,
        freeDays,
        freeHours,
      }),
    },
  ),
);
