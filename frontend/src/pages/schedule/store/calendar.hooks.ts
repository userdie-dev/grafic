import { useFriendSchedules, useMyShifts, useSubscriptions } from "@/shared/api/queries";
import type { Shift } from "@/shared/api/api.dto";
import { parseDate } from "@internationalized/date";
import { localizeShift } from "@/shared/lib/tz";
import { useGetFriends } from "./friends.hooks";
import { demoFriendShifts, isDemoFriend } from "./demo-friends";

export type ScheduleEntry = { personId: string; name: string; color: string; shift: Shift };

export function useCalendarSchedule(from: string, to: string) {
  const friends = useGetFriends();
  // Two valid time zones can be more than 24 hours apart.
  const hasRange = Boolean(from && to);
  const rangeStart = hasRange ? parseDate(from).subtract({ days: 2 }).toString() : from;
  const rangeEnd = hasRange ? parseDate(to).add({ days: 2 }).toString() : to;
  const mine = useMyShifts(rangeStart, rangeEnd);
  const subscriptions = useSubscriptions();
  const schedules = useFriendSchedules(rangeStart, rangeEnd);
  const entries: ScheduleEntry[] = (mine.data ?? []).map((shift) => ({
    personId: "me", name: "Я", color: "#2563eb", shift: localizeShift(shift),
  }));

  for (const schedule of schedules.data ?? []) {
    const friend = friends.find((item) => item.id === schedule.ownerId);
    for (const shift of schedule.shifts) {
      entries.push({
        personId: schedule.ownerId,
        name: friend?.name ?? "Друг",
        color: friend?.color ?? "#16a34a",
        shift: localizeShift(shift),
      });
    }
  }

  const demoPeople = friends.filter((friend) => isDemoFriend(friend.id));
  for (const friend of demoPeople) {
    for (const shift of demoFriendShifts(friend.id, from, to)) {
      entries.push({ personId: friend.id, name: friend.name, color: friend.color, shift });
    }
  }

  const loaded = mine.isSuccess && subscriptions.isSuccess && schedules.isSuccess &&
    !mine.isPlaceholderData && !schedules.isPlaceholderData &&
    subscriptions.data.every((subscription) => schedules.data.some((schedule) => schedule.ownerId === subscription.ownerId));

  return {
    entries: hasRange ? entries.filter(({ shift }) => shift.date >= from && shift.date <= to) : entries,
    loaded,
    peopleCount: 1 + (subscriptions.data?.length ?? 0) + demoPeople.length,
    isError: mine.isError || subscriptions.isError || schedules.isError,
  };
}
