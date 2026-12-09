import { beforeEach, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { resetLocalTimeZone, setLocalTimeZone } from "@internationalized/date";
import * as api from "@/shared/api/api";
import { http } from "@/shared/api/axios";

let request: MockInstance<typeof http.request>;
beforeEach(() => {
  request = vi.spyOn(http, "request").mockResolvedValue({ ok: true });
});
it("registers devices and regenerates share codes", async () => {
  expect(await api.registerDevice()).toEqual({ ok: true });
  expect(request).toHaveBeenLastCalledWith({ method: "POST", url: "/devices" });
  await api.regenerateShareCode();
  expect(request).toHaveBeenLastCalledWith({ method: "POST", url: "/me/share-code/regenerate" });
});
it("fetches schedules with complete date ranges only", async () => {
  await api.getMyShifts("2026-03-01", "2026-03-31");
  expect(request).toHaveBeenLastCalledWith({ method: "GET", url: "/me/shifts", params: { from: "2026-03-01", to: "2026-03-31" } });
  await api.getMyShifts("2026-03-01");
  expect(request).toHaveBeenLastCalledWith({ method: "GET", url: "/me/shifts", params: undefined });
  await api.getFriendSchedules("2026-03-01", "2026-03-31");
  expect(request).toHaveBeenLastCalledWith({ method: "GET", url: "/friends/shifts", params: { from: "2026-03-01", to: "2026-03-31" } });
});
it("saves shift payloads and safely encodes deletion identifiers", async () => {
  const shift = { date: "2026-03-10", start: "01:00", end: "06:00", note: "Ночная" };
  const timeZone = "Asia/Yekaterinburg";
  setLocalTimeZone(timeZone);
  try {
    expect(await api.saveMyShifts([shift])).toEqual({ ok: true });
    expect(request).toHaveBeenLastCalledWith(expect.objectContaining({
      method: "PUT",
      url: "/me/shifts",
      data: { shifts: [{
        ...shift,
        timing: { timeZone, startsAt: "2026-03-09T20:00:00.000Z", endsAt: "2026-03-10T01:00:00.000Z" },
      }] },
    }));
  } finally {
    resetLocalTimeZone();
  }
  await api.deleteMyShift("a/b?");
  expect(request).toHaveBeenCalledWith({ method: "DELETE", url: "/me/shifts/a%2Fb%3F" });
});
it("converts a moved shift in the schedule's original time zone", async () => {
  await api.moveMySchedule({ id: "shift", date: "2026-03-08", start: "09:00", end: "18:00", timeZone: "America/New_York" });
  expect(request).toHaveBeenLastCalledWith(expect.objectContaining({
    method: "PUT",
    url: "/me/shifts/schedules/shift",
    data: {
      date: "2026-03-08",
      timing: { timeZone: "America/New_York", startsAt: "2026-03-08T13:00:00.000Z", endsAt: "2026-03-08T22:00:00.000Z" },
    },
  }));
});
it("lists, adds and removes subscriptions", async () => {
  await api.getSubscriptions();
  expect(request).toHaveBeenCalledWith({ method: "GET", url: "/subscriptions" });
  await api.subscribeToFriend("ABC123");
  expect(request).toHaveBeenCalledWith(expect.objectContaining({
    method: "POST", url: "/subscriptions", data: { code: "ABC123" },
  }));
  await api.unsubscribeFromFriend("a/b");
  expect(request).toHaveBeenCalledWith({ method: "DELETE", url: "/subscriptions/a%2Fb" });
});
it("propagates server failures to the caller", async () => {
  request.mockRejectedValue(new Error("offline"));
  await expect(api.saveMyShifts([])).rejects.toThrow("offline");
});
