import { beforeEach, expect, it, vi } from "vitest";
import { useCalendarSchedule } from "@/pages/schedule/store/calendar.hooks";

const mocks = vi.hoisted(() => ({
  mine: vi.fn(), subscriptions: vi.fn(), schedules: vi.fn(), friends: vi.fn(),
}));
vi.mock("@/app/store/device.hooks", () => ({ useGetDevice: () => ({ userId: "me" }) }));
vi.mock("@/shared/api/queries", () => ({
  useMyShifts: mocks.mine, useSubscriptions: mocks.subscriptions, useFriendSchedules: mocks.schedules,
}));
vi.mock("@/pages/schedule/store/friends.hooks", () => ({ useGetFriends: mocks.friends }));
const shift = { id: "shift", userId: "me", date: "2026-03-10", start: "09:00", end: "18:00", note: null };
const result = (data: unknown) => ({ data, isSuccess: true, isError: false, isPlaceholderData: false });
beforeEach(() => {
  mocks.mine.mockReturnValue(result([shift]));
  mocks.subscriptions.mockReturnValue(result([{ ownerId: "anna" }]));
  mocks.schedules.mockReturnValue(result([{ ownerId: "anna", shifts: [{ ...shift, userId: "anna" }] }]));
  mocks.friends.mockReturnValue([{ id: "anna", name: "Анна", color: "#abcdef" }]);
});
it("combines own and friend shifts with display metadata and requested range", () => {
  const schedule = useCalendarSchedule("2026-03-01", "2026-03-31");
  expect(schedule).toMatchObject({ loaded: true, peopleCount: 2, isError: false });
  expect(schedule.entries).toMatchObject([
    { personId: "me", name: "Я", color: "#2563eb", shift },
    { personId: "anna", name: "Анна", color: "#abcdef" },
  ]);
  expect(mocks.mine).toHaveBeenCalledWith("me", "2026-03-01", "2026-03-31");
  expect(mocks.schedules).toHaveBeenCalledWith("me", "2026-03-01", "2026-03-31");
});
it("uses fallback metadata for unknown friends", () => {
  mocks.friends.mockReturnValue([]);
  expect(useCalendarSchedule("", "").entries[1]).toMatchObject({ name: "Друг", color: "#16a34a" });
});
it("does not report complete data until every subscription is loaded", () => {
  mocks.schedules.mockReturnValue(result([]));
  expect(useCalendarSchedule("", "").loaded).toBe(false);
});
it.each(["mine", "schedules"] as const)("does not report placeholder %s data as loaded", (key) => {
  mocks[key].mockReturnValue({ ...result([]), isPlaceholderData: true });
  expect(useCalendarSchedule("", "").loaded).toBe(false);
});
it("handles pending requests and surfaces request errors", () => {
  mocks.mine.mockReturnValue({ data: undefined, isSuccess: false, isError: true });
  mocks.schedules.mockReturnValue({ data: undefined, isSuccess: false });
  mocks.subscriptions.mockReturnValue({ data: undefined, isSuccess: false });
  expect(useCalendarSchedule("", "")).toEqual({ entries: [], loaded: false, peopleCount: 1, isError: true });
});
