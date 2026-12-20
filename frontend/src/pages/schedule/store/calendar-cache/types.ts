import type { FriendSchedule, Shift } from "@/shared/api/api.dto";

export interface CalendarCacheEntry<T> {
  userId: string;
  from?: string;
  to?: string;
  data: T;
}

export interface CalendarCacheState {
  myShifts: CalendarCacheEntry<Shift[]> | null;
  friendSchedules: CalendarCacheEntry<FriendSchedule[]> | null;
}

export interface CalendarCacheActions {
  setMyShifts: (entry: CalendarCacheState["myShifts"]) => void;
  setFriendSchedules: (entry: CalendarCacheState["friendSchedules"]) => void;
}

export interface CalendarCacheStore extends CalendarCacheState {
  actions: CalendarCacheActions;
}
