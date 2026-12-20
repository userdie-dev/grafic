import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CalendarCacheState, CalendarCacheStore } from "./types";

export const useCalendarCacheStore = create<CalendarCacheStore>()(
  persist(
    (set) => ({
      myShifts: null,
      friendSchedules: null,
      actions: {
        setMyShifts: (myShifts) => set({ myShifts }),
        setFriendSchedules: (friendSchedules) => set({ friendSchedules }),
      },
    }),
    {
      name: "calendar-cache-store",
      partialize: ({ myShifts, friendSchedules }) => ({ myShifts, friendSchedules }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<CalendarCacheState> | undefined;
        return {
          ...current,
          myShifts: saved?.myShifts ?? current.myShifts,
          friendSchedules: saved?.friendSchedules ?? current.friendSchedules,
        };
      },
    },
  ),
);
