import { useCalendarCacheStore } from "./calendar-cache.store";
import { friendSchedulesSelector, myShiftsSelector } from "./selectors";

export const useCachedMyShifts = () => useCalendarCacheStore(myShiftsSelector);
export const useCachedFriendSchedules = () => useCalendarCacheStore(friendSchedulesSelector);
