import type { CalendarCacheStore } from "./types";

export const myShiftsSelector = (state: CalendarCacheStore) => state.myShifts;
export const friendSchedulesSelector = (state: CalendarCacheStore) => state.friendSchedules;
